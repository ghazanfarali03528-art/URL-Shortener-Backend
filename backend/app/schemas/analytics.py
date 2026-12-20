from pydantic import BaseModel


class OverviewStats(BaseModel):
    total_links: int
    total_clicks: int
    active_links: int
    avg_click_rate: float


class AnalyticsOverview(BaseModel):
    total_clicks: int
    unique_visitors: int
    avg_click_rate: float
    top_country: str | None = None
    top_country_share: float = 0.0


class ClickPoint(BaseModel):
    date: str
    clicks: int
    visitors: int


class TopLink(BaseModel):
    slug: str
    url: str
    clicks: int
    share: float


class CountryStat(BaseModel):
    country: str
    clicks: int
    share: float


class ReferrerStat(BaseModel):
    name: str
    clicks: int
    share: float


class DeviceStat(BaseModel):
    name: str
    clicks: int
    share: float


class HeatmapResponse(BaseModel):
    days: list[str]
    hours: list[str]
    values: list[list[int]]
