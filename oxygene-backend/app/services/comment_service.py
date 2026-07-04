from urllib.parse import unquote

from fastapi import HTTPException, status

from app.repositories.comment_repository import (
    count_comments_by_article,
    count_comments_by_status,
    count_recent_comments_by_user,
    create_comment,
    delete_comment,
    get_comment_by_id,
    get_comments_by_article,
    get_comments_by_status,
    serialize_comment,
    update_comment,
    update_comment_status,
)
from app.repositories.moderation_repository import count_active_warnings, insert_moderation_log
from app.repositories.user_repository import ban_user, increment_warning_count
from app.schemas.comment import CommentAdmin, CommentCreate, CommentPublic, CommentsAdminPage, CommentsPage, CommentUpdate
from app.services.auth_service import get_current_user_from_token
from app.services.moderation_service import AUTO_REJECT_THRESHOLD, FLAG_THRESHOLD, classify_comment

# Max comments a single user can post on the same article within 1 hour
SPAM_LIMIT = 5
SPAM_WINDOW_MINUTES = 60


async def create_my_comment(token: str, payload: CommentCreate) -> CommentPublic:
    current_user = await get_current_user_from_token(token)

    if getattr(current_user, "is_banned", False):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Your account is banned: {getattr(current_user, 'ban_reason', 'No reason provided')}"
        )

    # ── Spam guard ────────────────────────────────────────────────────────────
    recent = await count_recent_comments_by_user(
        user_id=current_user.id,
        article_url=payload.article_url,
        within_minutes=SPAM_WINDOW_MINUTES,
    )
    if recent >= SPAM_LIMIT:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=(
                f"You have reached the limit of {SPAM_LIMIT} comments "
                f"per article per hour. Please wait before commenting again."
            ),
        )

    # ── AI Moderation ─────────────────────────────────────────────────────────
    result = await classify_comment(payload.content)
    active_warnings = await count_active_warnings(current_user.id)

    score = result.get("toxicity_score", 0.0)
    category = result.get("category", "unclassified")
    ai_reason = result.get("reason", "")
    
    comment_status = "approved"
    log_action = "approved"

    if score < FLAG_THRESHOLD:
        comment_status = "approved"
        log_action = "approved"
    elif FLAG_THRESHOLD <= score < AUTO_REJECT_THRESHOLD:
        comment_status = "pending_review"
        log_action = "flagged_for_review"
    else:
        comment_status = "rejected"
        if active_warnings == 0:
            log_action = "warning"
            await increment_warning_count(current_user.id)
        else:
            log_action = "banned"
            await ban_user(current_user.id, reason=category)

    doc = await create_comment(
        user_id=current_user.id,
        username=current_user.name,
        article_url=payload.article_url,
        article_title=payload.article_title,
        content=payload.content,
        status=comment_status,
        toxicity_score=score,
        moderation_category=category,
    )
    
    await insert_moderation_log(
        comment_id=str(doc["_id"]),
        user_id=current_user.id,
        action=log_action,
        category=category,
        toxicity_score=score,
        reason=ai_reason,
    )

    if log_action == "warning":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=ai_reason + " This is your first warning.")
    elif log_action == "banned":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=ai_reason + " Your account has been banned.")

    return CommentPublic(**serialize_comment(doc))


async def list_article_comments(
    article_url: str,
    page: int = 1,
    page_size: int = 20,
    token: str | None = None,
) -> CommentsPage:
    if page < 1:
        page = 1
    if page_size < 1 or page_size > 50:
        page_size = 20

    requesting_user_id = None
    if token:
        try:
            current_user = await get_current_user_from_token(token)
            requesting_user_id = current_user.id
        except Exception:
            pass

    docs = await get_comments_by_article(article_url, page, page_size, requesting_user_id)
    total = await count_comments_by_article(article_url, requesting_user_id)
    has_more = (page * page_size) < total

    comments = [CommentPublic(**serialize_comment(doc)) for doc in docs]
    return CommentsPage(
        comments=comments,
        total=total,
        page=page,
        page_size=page_size,
        has_more=has_more,
    )


async def edit_my_comment(token: str, comment_id: str, payload: CommentUpdate) -> CommentPublic:
    current_user = await get_current_user_from_token(token)

    existing = await get_comment_by_id(comment_id)
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment not found",
        )

    if existing["user_id"] != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only edit your own comments",
        )

    updated = await update_comment(comment_id, payload.content)
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment not found after update",
        )
    return CommentPublic(**serialize_comment(updated))


async def delete_my_comment(token: str, comment_id: str) -> None:
    current_user = await get_current_user_from_token(token)

    existing = await get_comment_by_id(comment_id)
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment not found",
        )

    if existing["user_id"] != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own comments",
        )

    deleted = await delete_comment(comment_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment could not be deleted",
        )


async def list_pending_review_comments(page: int = 1, page_size: int = 20) -> CommentsAdminPage:
    if page < 1:
        page = 1
    if page_size < 1 or page_size > 50:
        page_size = 20

    docs = await get_comments_by_status("pending_review", page, page_size)
    total = await count_comments_by_status("pending_review")
    has_more = (page * page_size) < total

    comments = [CommentAdmin(**serialize_comment(doc)) for doc in docs]
    return CommentsAdminPage(
        comments=comments,
        total=total,
        page=page,
        page_size=page_size,
        has_more=has_more,
    )


async def override_comment_status(comment_id: str, approve: bool) -> CommentAdmin:
    existing = await get_comment_by_id(comment_id)
    if not existing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Comment not found")
        
    if existing.get("status") != "pending_review":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Comment already reviewed")
        
    new_status = "approved" if approve else "rejected"
    updated = await update_comment_status(comment_id, status=new_status)
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Comment not found after update")
        
    return CommentAdmin(**serialize_comment(updated))
