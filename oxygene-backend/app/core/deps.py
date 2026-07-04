from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from app.schemas.user import UserPublic
from app.services.auth_service import get_current_user_from_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/token")

async def require_admin(token: str = Depends(oauth2_scheme)) -> UserPublic:
    user = await get_current_user_from_token(token)
    if user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return user
