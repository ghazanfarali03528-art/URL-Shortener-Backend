from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.core.config import settings
from app.core.rate_limit import rate_limit
from app.core.security import create_access_token
from app.db.mongodb import get_db
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse, UserOut
from app.services.auth_service import authenticate_user, create_user, transfer_anon_links

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=201,
    dependencies=[Depends(rate_limit("auth-register", settings.rate_limit_auth, settings.rate_limit_window_seconds))],
)
async def register(payload: RegisterRequest, db=Depends(get_db)):
    user = await create_user(db, email=payload.email, password=payload.password, name=payload.name)
    await transfer_anon_links(db, anon_id=payload.anon_id, user_id=user["id"])
    token = create_access_token(user["id"])
    return TokenResponse(access_token=token)


@router.post(
    "/login",
    response_model=TokenResponse,
    dependencies=[Depends(rate_limit("auth-login", settings.rate_limit_auth, settings.rate_limit_window_seconds))],
)
async def login(payload: LoginRequest, db=Depends(get_db)):
    user = await authenticate_user(db, email=payload.email, password=payload.password)
    await transfer_anon_links(db, anon_id=payload.anon_id, user_id=user["id"])
    token = create_access_token(user["id"])
    return TokenResponse(access_token=token)


@router.get("/me", response_model=UserOut)
async def me(current_user=Depends(get_current_user)):
    return UserOut(**current_user)
