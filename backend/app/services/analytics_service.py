from datetime import datetime, timedelta, timezone

from app.db.utils import oid


DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
HOURS = ["12a", "3a", "6a", "9a", "12p", "3p", "6p", "9p"]


def _owner_match(user: dict | None, anon_id: str | None) -> dict:
    if user:
        return {"owner_user_id": user["id"]}
    if anon_id:
        return {"owner_user_id": None, "owner_anon_id": anon_id}
    return {"_id": None}


async def get_overview_stats(db, *, user: dict | None, anon_id: str | None) -> dict:
    match = _owner_match(user, anon_id)
    pipeline = [
        {"$match": match},
        {"$group": {
            "_id": None,
            "total_links": {"$sum": 1},
            "total_clicks": {"$sum": "$clicks"},
            "active_links": {"$sum": {"$cond": [{"$eq": ["$status", "active"]}, 1, 0]}},
        }},
    ]
    agg = await db.links.aggregate(pipeline).to_list(1)
    row = agg[0] if agg else {}
    total_links = int(row.get("total_links", 0))
    total_clicks = int(row.get("total_clicks", 0))
    active_links = int(row.get("active_links", 0))
    avg_click_rate = (total_clicks / total_links) if total_links else 0.0
    return {
        "total_links": total_links,
        "total_clicks": total_clicks,
        "active_links": active_links,
        "avg_click_rate": round(avg_click_rate, 2),
    }


async def _owned_link_ids(db, *, user: dict | None, anon_id: str | None, link_id: str | None = None) -> list[str]:
    match = _owner_match(user, anon_id)
    if link_id:
        try:
            match = {**match, "_id": oid(link_id)}
        except Exception:
            return []
    cursor = db.links.find(match, {"_id": 1})
    return [str(doc["_id"]) async for doc in cursor]


async def get_analytics_overview(db, *, user: dict | None, anon_id: str | None, link_id: str | None = None) -> dict:
    link_ids = await _owned_link_ids(db, user=user, anon_id=anon_id, link_id=link_id)
    if not link_ids:
        return {"total_clicks": 0, "unique_visitors": 0, "avg_click_rate": 0.0, "top_country": None, "top_country_share": 0.0}
    match = {"link_id": {"$in": link_ids}}
    total_clicks = await db.clicks.count_documents(match)
    unique = await db.clicks.distinct("visitor_hash", {**match, "visitor_hash": {"$ne": None}})
    unique_visitors = len(unique)
    country_pipeline = [
        {"$match": match},
        {"$group": {"_id": "$country", "clicks": {"$sum": 1}}},
        {"$sort": {"clicks": -1}},
        {"$limit": 1},
    ]
    top = await db.clicks.aggregate(country_pipeline).to_list(1)
    top_country = None
    top_country_share = 0.0
    if top:
        top_country = top[0]["_id"] or "Unknown"
        top_country_share = round((top[0]["clicks"] / total_clicks) * 100, 2) if total_clicks else 0.0
    link_count = len(link_ids)
    avg_click_rate = round((total_clicks / link_count), 2) if link_count else 0.0
    return {
        "total_clicks": total_clicks,
        "unique_visitors": unique_visitors,
        "avg_click_rate": avg_click_rate,
        "top_country": top_country,
        "top_country_share": top_country_share,
    }


async def get_clicks_timeseries(db, *, user: dict | None, anon_id: str | None, days: int = 30, link_id: str | None = None) -> list[dict]:
    link_ids = await _owned_link_ids(db, user=user, anon_id=anon_id, link_id=link_id)
    if not link_ids:
        return []
    since = datetime.now(timezone.utc) - timedelta(days=days - 1)
    since = since.replace(hour=0, minute=0, second=0, microsecond=0)
    pipeline = [
        {"$match": {"link_id": {"$in": link_ids}, "created_at": {"$gte": since}}},
        {"$group": {
            "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$created_at", "timezone": "UTC"}},
            "clicks": {"$sum": 1},
            "visitors": {"$addToSet": "$visitor_hash"},
        }},
        {"$project": {"_id": 0, "date": "$_id", "clicks": 1, "visitors": {"$size": "$visitors"}}},
        {"$sort": {"date": 1}},
    ]
    rows = await db.clicks.aggregate(pipeline).to_list(None)
    by_date = {r["date"]: r for r in rows}
    out = []
    for i in range(days):
        d = (since + timedelta(days=i)).date().isoformat()
        r = by_date.get(d, {"date": d, "clicks": 0, "visitors": 0})
        out.append({"date": r["date"], "clicks": int(r["clicks"]), "visitors": int(r["visitors"])})
    return out


async def get_top_links(db, *, user: dict | None, anon_id: str | None, limit: int = 5, link_id: str | None = None) -> list[dict]:
    match = _owner_match(user, anon_id)
    if link_id:
        try:
            match = {**match, "_id": oid(link_id)}
        except Exception:
            return []
    cursor = db.links.find(match, {"slug": 1, "url": 1, "clicks": 1}).sort("clicks", -1).limit(limit)
    items = []
    max_clicks = 0
    async for doc in cursor:
        item = {"slug": doc["slug"], "url": doc["url"], "clicks": int(doc.get("clicks", 0))}
        max_clicks = max(max_clicks, item["clicks"])
        items.append(item)
    for item in items:
        item["share"] = round((item["clicks"] / max_clicks) * 100, 2) if max_clicks else 0.0
    return items


async def get_country_stats(db, *, user: dict | None, anon_id: str | None, limit: int = 10, link_id: str | None = None) -> list[dict]:
    link_ids = await _owned_link_ids(db, user=user, anon_id=anon_id, link_id=link_id)
    if not link_ids:
        return []
    pipeline = [
        {"$match": {"link_id": {"$in": link_ids}}},
        {"$group": {"_id": {"$ifNull": ["$country", "Unknown"]}, "clicks": {"$sum": 1}}},
        {"$sort": {"clicks": -1}},
        {"$limit": limit},
    ]
    rows = await db.clicks.aggregate(pipeline).to_list(None)
    total = sum(r["clicks"] for r in rows) or 1
    return [{"country": r["_id"] or "Unknown", "clicks": int(r["clicks"]), "share": round((r["clicks"] / total) * 100, 2)} for r in rows]


async def get_referrer_stats(db, *, user: dict | None, anon_id: str | None, limit: int = 10, link_id: str | None = None) -> list[dict]:
    link_ids = await _owned_link_ids(db, user=user, anon_id=anon_id, link_id=link_id)
    if not link_ids:
        return []
    pipeline = [
        {"$match": {"link_id": {"$in": link_ids}}},
        {"$group": {"_id": {"$ifNull": ["$referrer_host", "Direct"]}, "clicks": {"$sum": 1}}},
        {"$sort": {"clicks": -1}},
        {"$limit": limit},
    ]
    rows = await db.clicks.aggregate(pipeline).to_list(None)
    total = sum(r["clicks"] for r in rows) or 1
    return [{"name": r["_id"] or "Direct", "clicks": int(r["clicks"]), "share": round((r["clicks"] / total) * 100, 2)} for r in rows]


async def get_device_stats(db, *, user: dict | None, anon_id: str | None, link_id: str | None = None) -> list[dict]:
    link_ids = await _owned_link_ids(db, user=user, anon_id=anon_id, link_id=link_id)
    if not link_ids:
        return []
    pipeline = [
        {"$match": {"link_id": {"$in": link_ids}}},
        {"$group": {"_id": {"$ifNull": ["$device", "Unknown"]}, "clicks": {"$sum": 1}}},
        {"$sort": {"clicks": -1}},
    ]
    rows = await db.clicks.aggregate(pipeline).to_list(None)
    total = sum(r["clicks"] for r in rows) or 1
    return [{"name": r["_id"] or "Unknown", "clicks": int(r["clicks"]), "share": round((r["clicks"] / total) * 100, 2)} for r in rows]


async def get_heatmap(db, *, user: dict | None, anon_id: str | None, days_back: int = 30, link_id: str | None = None) -> dict:
    link_ids = await _owned_link_ids(db, user=user, anon_id=anon_id, link_id=link_id)
    # 7 x 8 grid (Mon-Sun x 3-hour buckets)
    grid = [[0 for _ in range(8)] for _ in range(7)]
    if not link_ids:
        return {"days": DAYS, "hours": HOURS, "values": grid}
    since = datetime.now(timezone.utc) - timedelta(days=days_back)
    pipeline = [
        {"$match": {"link_id": {"$in": link_ids}, "created_at": {"$gte": since}}},
        {"$project": {
            "dow": {"$dayOfWeek": {"date": "$created_at", "timezone": "UTC"}},  # 1=Sun..7=Sat
            "hour": {"$hour": {"date": "$created_at", "timezone": "UTC"}},
        }},
        {"$group": {"_id": {"dow": "$dow", "bucket": {"$floor": {"$divide": ["$hour", 3]}}}, "clicks": {"$sum": 1}}},
    ]
    rows = await db.clicks.aggregate(pipeline).to_list(None)
    # map Mongo dow (1=Sun..7=Sat) to Mon=0..Sun=6
    dow_map = {2: 0, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 1: 6}
    for r in rows:
        day_idx = dow_map.get(r["_id"]["dow"], 0)
        bucket = int(r["_id"]["bucket"])
        if 0 <= bucket < 8:
            grid[day_idx][bucket] += int(r["clicks"])
    return {"days": DAYS, "hours": HOURS, "values": grid}
