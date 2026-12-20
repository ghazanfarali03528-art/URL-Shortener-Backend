from fastapi import APIRouter, Depends, Query

from app.api.deps import get_current_user
from app.core.config import settings
from app.core.rate_limit import rate_limit
from app.db.mongodb import get_db
from app.schemas.analytics import (
    AnalyticsOverview,
    ClickPoint,
    CountryStat,
    DeviceStat,
    HeatmapResponse,
    OverviewStats,
    ReferrerStat,
    TopLink,
)
from app.services.analytics_service import (
    get_analytics_overview,
    get_clicks_timeseries,
    get_country_stats,
    get_device_stats,
    get_heatmap,
    get_overview_stats,
    get_referrer_stats,
    get_top_links,
)

router = APIRouter(
    prefix="/analytics",
    tags=["analytics"],
    dependencies=[Depends(rate_limit("analytics", settings.rate_limit_api, settings.rate_limit_window_seconds))],
)


@router.get("/summary", response_model=OverviewStats)
async def summary(db=Depends(get_db), user=Depends(get_current_user)):
    return await get_overview_stats(db, user=user, anon_id=None)


@router.get("/overview", response_model=AnalyticsOverview)
async def overview(link_id: str | None = None, db=Depends(get_db), user=Depends(get_current_user)):
    return await get_analytics_overview(db, user=user, anon_id=None, link_id=link_id)


@router.get("/clicks", response_model=list[ClickPoint])
async def clicks(days: int = Query(30, ge=1, le=180), link_id: str | None = None, db=Depends(get_db), user=Depends(get_current_user)):
    return await get_clicks_timeseries(db, user=user, anon_id=None, days=days, link_id=link_id)


@router.get("/top-links", response_model=list[TopLink])
async def top_links(limit: int = Query(5, ge=1, le=50), link_id: str | None = None, db=Depends(get_db), user=Depends(get_current_user)):
    return await get_top_links(db, user=user, anon_id=None, limit=limit, link_id=link_id)


@router.get("/countries", response_model=list[CountryStat])
async def countries(limit: int = Query(10, ge=1, le=100), link_id: str | None = None, db=Depends(get_db), user=Depends(get_current_user)):
    return await get_country_stats(db, user=user, anon_id=None, limit=limit, link_id=link_id)


@router.get("/referrers", response_model=list[ReferrerStat])
async def referrers(limit: int = Query(10, ge=1, le=100), link_id: str | None = None, db=Depends(get_db), user=Depends(get_current_user)):
    return await get_referrer_stats(db, user=user, anon_id=None, limit=limit, link_id=link_id)


@router.get("/devices", response_model=list[DeviceStat])
async def devices(link_id: str | None = None, db=Depends(get_db), user=Depends(get_current_user)):
    return await get_device_stats(db, user=user, anon_id=None, link_id=link_id)


@router.get("/heatmap", response_model=HeatmapResponse)
async def heatmap(days: int = Query(30, ge=1, le=180), link_id: str | None = None, db=Depends(get_db), user=Depends(get_current_user)):
    return await get_heatmap(db, user=user, anon_id=None, days_back=days, link_id=link_id)
