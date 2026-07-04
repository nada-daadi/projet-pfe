from datetime import datetime, timezone, timedelta
from typing import Any

from pymongo import ASCENDING, DESCENDING

from app.core.database import database


moderation_logs_collection = database["moderation_logs"]


async def create_moderation_indexes() -> None:
    await moderation_logs_collection.create_index(
        [("user_id", ASCENDING)],
        name="moderation_user_id_index",
    )
    await moderation_logs_collection.create_index(
        [("created_at", DESCENDING)],
        name="moderation_created_at_index",
    )


async def insert_moderation_log(
    comment_id: str | None,
    user_id: str,
    action: str,
    category: str,
    toxicity_score: float,
    reason: str
) -> dict[str, Any]:
    now = datetime.now(timezone.utc)
    doc = {
        "comment_id": comment_id,
        "user_id": user_id,
        "action": action,
        "category": category,
        "toxicity_score": toxicity_score,
        "reason": reason,
        "created_at": now,
    }
    result = await moderation_logs_collection.insert_one(doc)
    doc["_id"] = result.inserted_id
    return doc


async def count_active_warnings(user_id: str, since_days: int = 90) -> int:
    since = datetime.now(timezone.utc) - timedelta(days=since_days)
    return await moderation_logs_collection.count_documents(
        {
            "user_id": user_id,
            "action": "warning",
            "created_at": {"$gte": since},
        }
    )
