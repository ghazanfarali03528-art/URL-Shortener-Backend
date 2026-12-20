from fastapi import APIRouter, Depends, Request
from fastapi.responses import RedirectResponse

from app.core.config import settings
from app.core.rate_limit import rate_limit
from app.db.mongodb import get_db
from app.services.link_service import resolve_and_track_click

router = APIRouter(tags=["redirect"])


@router.get("/r/{slug}", dependencies=[Depends(rate_limit("redirect", settings.rate_limit_redirect, settings.rate_limit_window_seconds))])
async def redirect_slug(slug: str, request: Request, db=Depends(get_db)):
    ip = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")
    referrer = request.headers.get("referer")
    country = request.headers.get("cf-ipcountry") or request.headers.get("x-country")
    url = await resolve_and_track_click(db, slug=slug, ip=ip, user_agent=user_agent, referrer=referrer, country=country)
    return RedirectResponse(url=url, status_code=307)
