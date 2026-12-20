from fastapi import APIRouter, Depends, Query

from app.api.deps import get_current_user, get_optional_user
from app.core.config import settings
from app.core.rate_limit import rate_limit
from app.db.mongodb import get_db
from app.schemas.link import LinkCreate, LinkCreateResponse, LinkListResponse, LinkOut, LinkUpdate
from app.services.link_service import create_link, delete_link, get_link_owned, list_links, update_link

router = APIRouter(
    prefix="/links",
    tags=["links"],
    dependencies=[Depends(rate_limit("links-api", settings.rate_limit_api, settings.rate_limit_window_seconds))],
)


@router.post(
    "",
    response_model=LinkCreateResponse,
    status_code=201,
    dependencies=[Depends(rate_limit("create-link", settings.rate_limit_create_link, settings.rate_limit_window_seconds))],
)
async def create_link_endpoint(payload: LinkCreate, db=Depends(get_db), user=Depends(get_optional_user)):
    link, anon_id = await create_link(db, payload=payload, user=user)
    return LinkCreateResponse(link=LinkOut(**link), anon_id=anon_id)


@router.get("", response_model=LinkListResponse)
async def list_links_endpoint(
    q: str | None = None,
    status: str = Query("all"),
    sort: str = Query("newest"),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db=Depends(get_db),
    user=Depends(get_current_user),
):
    items, total = await list_links(db, user=user, anon_id=None, q=q, status_filter=status, sort=sort, page=page, page_size=page_size)
    return LinkListResponse(items=[LinkOut(**i) for i in items], total=total, page=page, page_size=page_size)


@router.get("/{link_id}", response_model=LinkOut)
async def get_link_endpoint(link_id: str, db=Depends(get_db), user=Depends(get_current_user)):
    link = await get_link_owned(db, link_id=link_id, user=user, anon_id=None)
    return LinkOut(**link)


@router.patch("/{link_id}", response_model=LinkOut)
async def update_link_endpoint(link_id: str, payload: LinkUpdate, db=Depends(get_db), user=Depends(get_current_user)):
    link = await update_link(db, link_id=link_id, user=user, anon_id=None, payload=payload)
    return LinkOut(**link)


@router.delete("/{link_id}", status_code=204)
async def delete_link_endpoint(link_id: str, db=Depends(get_db), user=Depends(get_current_user)):
    await delete_link(db, link_id=link_id, user=user, anon_id=None)
    return None
