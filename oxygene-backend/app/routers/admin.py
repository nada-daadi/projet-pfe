from fastapi import APIRouter, Depends, Query
from typing import List

from app.core.deps import require_admin
from app.schemas.user import UserPublic

router = APIRouter()

@router.get("/me", response_model=UserPublic)
async def get_admin_profile(current_admin: UserPublic = Depends(require_admin)):
    """
    Lightweight admin-only route to prove the require_admin dependency works.
    Returns the admin's own profile.
    """
    return current_admin


@router.post("/users/{user_id}/unban", response_model=UserPublic)
async def unban_user_endpoint(
    user_id: str,
    current_admin: UserPublic = Depends(require_admin)
):
    from app.repositories.user_repository import unban_user
    from app.repositories.user_repository import serialize_user
    from fastapi import HTTPException, status
    
    updated = await unban_user(user_id)
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        
    return UserPublic(**serialize_user(updated))


@router.get("/users", response_model=List[UserPublic])
async def list_all_users(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=30, ge=1, le=100),
    current_admin: UserPublic = Depends(require_admin),
):
    from app.repositories.user_repository import serialize_user
    from app.core.database import database
    from pymongo import DESCENDING
    
    users_collection = database["users"]
    skip = (page - 1) * page_size
    cursor = users_collection.find({}).sort("created_at", DESCENDING).skip(skip).limit(page_size)
    docs = await cursor.to_list(length=page_size)
    return [UserPublic(**serialize_user(d)) for d in docs]


@router.get("/users/banned", response_model=List[UserPublic])
async def list_banned_users(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=30, ge=1, le=100),
    current_admin: UserPublic = Depends(require_admin),
):
    from app.repositories.user_repository import serialize_user
    from app.core.database import database
    from pymongo import DESCENDING
    
    users_collection = database["users"]
    skip = (page - 1) * page_size
    cursor = users_collection.find({"is_banned": True}).sort("banned_at", DESCENDING).skip(skip).limit(page_size)
    docs = await cursor.to_list(length=page_size)
    return [UserPublic(**serialize_user(d)) for d in docs]

