from datetime import datetime, timezone

from fastapi import HTTPException, status

from app.db.utils import oid, serialize_doc, str_id
from app.services.auth_service import generate_anon_id, generate_slug, normalize_url, utcnow, ensure_unique_slug


def _owner_filter(user: dict | None, anon_id: str | None) -> dict:
    if user:
        return {"owner_user_id": user["id"]}
    if anon_id:
        return {"owner_user_id": None, "owner_anon_id": anon_id}
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="anon_id is required for anonymous requests")


def _is_expired(link: dict) -> bool:
    exp = link.get("expiry")
    if not exp:
        return False
    if isinstance(exp, datetime) and exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)
    return exp <= datetime.now(timezone.utc)


async def _refresh_status_if_needed(db, link: dict) -> dict:
    if link.get("status") == "active" and _is_expired(link):
        await db.links.update_one({"_id": link["_id"]}, {"$set": {"status": "expired"}})
        link["status"] = "expired"
    if link.get("status") == "active" and link.get("click_limit") is not None and link.get("clicks", 0) >= link["click_limit"]:
        await db.links.update_one({"_id": link["_id"]}, {"$set": {"status": "expired"}})
        link["status"] = "expired"
    return link


def serialize_link(doc: dict) -> dict:
    d = serialize_doc(doc)
    if d is None:
        return d
    d["clicks"] = int(d.get("clicks", 0))
    d["tags"] = d.get("tags", [])
    return d


async def create_link(db, *, payload, user: dict | None) -> tuple[dict, str | None]:
    from app.core.config import settings

    anon_id = payload.anon_id
    if not user and not anon_id:
        anon_id = generate_anon_id()

    owner_filter = {"owner_user_id": user["id"]} if user else {"owner_user_id": None, "owner_anon_id": anon_id}
    max_links = settings.max_links_per_user if user else settings.max_links_per_anon
    existing = await db.links.count_documents(owner_filter)
    if existing >= max_links:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Link limit reached for this account")

    if payload.custom_slug:
        slug = payload.custom_slug
        await ensure_unique_slug(db, slug)
    else:
        # generate until unique
        for _ in range(10):
            slug = generate_slug()
            if not await db.links.find_one({"slug": slug}):
                break
        else:
            raise HTTPException(status_code=500, detail="Could not generate unique slug")

    doc = {
        "slug": slug,
        "url": normalize_url(str(payload.url)),
        "title": payload.title or None,
        "tags": [t.strip() for t in payload.tags if t and t.strip()],
        "expiry": payload.expiry,
        "click_limit": payload.click_limit,
        "clicks": 0,
        "status": "active",
        "created_at": utcnow(),
        "owner_user_id": user["id"] if user else None,
        "owner_anon_id": None if user else anon_id,
    }
    res = await db.links.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_link(doc), (None if user else anon_id)


async def list_links(db, *, user: dict | None, anon_id: str | None, q: str | None, status_filter: str | None, sort: str, page: int, page_size: int):
    filt = _owner_filter(user, anon_id)
    if status_filter and status_filter != "all":
        filt["status"] = status_filter
    if q:
        rx = {"$regex": q, "$options": "i"}
        filt["$or"] = [{"title": rx}, {"slug": rx}, {"url": rx}, {"tags": rx}]
    sort_map = {
        "newest": ("created_at", -1),
        "oldest": ("created_at", 1),
        "clicks": ("clicks", -1),
        "az": ("title", 1),
    }
    sort_field, sort_dir = sort_map.get(sort, ("created_at", -1))
    total = await db.links.count_documents(filt)
    cursor = db.links.find(filt).sort(sort_field, sort_dir).skip((page - 1) * page_size).limit(page_size)
    items = []
    async for doc in cursor:
        doc = await _refresh_status_if_needed(db, doc)
        items.append(serialize_link(doc))
    return items, total


async def get_link_owned(db, *, link_id: str, user: dict | None, anon_id: str | None) -> dict:
    try:
        _id = oid(link_id)
    except Exception:
        raise HTTPException(status_code=404, detail="Link not found")
    doc = await db.links.find_one({"_id": _id})
    if not doc:
        raise HTTPException(status_code=404, detail="Link not found")
    if user:
        if doc.get("owner_user_id") != user["id"]:
            raise HTTPException(status_code=403, detail="Not allowed")
    else:
        if not anon_id or doc.get("owner_anon_id") != anon_id or doc.get("owner_user_id") is not None:
            raise HTTPException(status_code=403, detail="Not allowed")
    doc = await _refresh_status_if_needed(db, doc)
    return serialize_link(doc)


async def update_link(db, *, link_id: str, user: dict | None, anon_id: str | None, payload) -> dict:
    # ensure ownership
    current = await get_link_owned(db, link_id=link_id, user=user, anon_id=anon_id)
    updates = {}
    data = payload.model_dump(exclude_unset=True)
    if "url" in data and data["url"] is not None:
        updates["url"] = normalize_url(str(data["url"]))
    if "custom_slug" in data and data["custom_slug"] is not None:
        slug = data["custom_slug"]
        if slug != current.get("slug"):
            await ensure_unique_slug(db, slug)
        updates["slug"] = slug
    if "title" in data:
        updates["title"] = data["title"]
    if "tags" in data and data["tags"] is not None:
        updates["tags"] = [t.strip() for t in data["tags"] if t and t.strip()]
    if "expiry" in data:
        updates["expiry"] = data["expiry"]
        # if expiry moved to future and was expired, reactivate unless paused explicitly not requested
        if data["expiry"] is None or data["expiry"] > datetime.now(timezone.utc):
            pass
    if "click_limit" in data:
        updates["click_limit"] = data["click_limit"]
    if "status" in data and data["status"] is not None:
        updates["status"] = data["status"]
    if not updates:
        return await get_link_owned(db, link_id=link_id, user=user, anon_id=anon_id)
    await db.links.update_one({"_id": oid(link_id)}, {"$set": updates})
    # if status was set active but constraints violated, recompute
    doc = await db.links.find_one({"_id": oid(link_id)})
    doc = await _refresh_status_if_needed(db, doc)
    # respect manual pause
    if updates.get("status") == "paused":
        await db.links.update_one({"_id": oid(link_id)}, {"$set": {"status": "paused"}})
        doc["status"] = "paused"
    return serialize_link(doc)


async def delete_link(db, *, link_id: str, user: dict | None, anon_id: str | None) -> None:
    await get_link_owned(db, link_id=link_id, user=user, anon_id=anon_id)
    await db.links.delete_one({"_id": oid(link_id)})
    await db.clicks.delete_many({"link_id": link_id})


def _referrer_host(referrer: str | None) -> str:
    if not referrer:
        return "Direct"
    try:
        from urllib.parse import urlparse

        host = urlparse(referrer).hostname or ""
        host = host.lower().removeprefix("www.")
        return host or "Direct"
    except Exception:
        return "Direct"


def _device_from_ua(user_agent: str | None) -> str:
    ua = (user_agent or "").lower()
    if not ua:
        return "Unknown"
    if any(k in ua for k in ["bot", "spider", "crawler", "curl", "wget"]):
        return "Bot"
    if any(k in ua for k in ["ipad", "tablet"]):
        return "Tablet"
    if any(k in ua for k in ["mobile", "android", "iphone", "ipod"]):
        return "Mobile"
    return "Desktop"


async def resolve_and_track_click(db, *, slug: str, ip: str | None, user_agent: str | None, referrer: str | None, country: str | None = None) -> str:
    doc = await db.links.find_one({"slug": slug})
    if not doc:
        raise HTTPException(status_code=404, detail="Link not found")
    doc = await _refresh_status_if_needed(db, doc)
    if doc.get("status") != "active":
        raise HTTPException(status_code=410, detail="Link is not active")
    if doc.get("click_limit") is not None and doc.get("clicks", 0) >= doc["click_limit"]:
        await db.links.update_one({"_id": doc["_id"]}, {"$set": {"status": "expired"}})
        raise HTTPException(status_code=410, detail="Link click limit reached")

    now = utcnow()
    visitor_hash = None
    if ip or user_agent:
        import hashlib
        visitor_hash = hashlib.sha256(f"{ip}|{user_agent}".encode()).hexdigest()

    click = {
        "link_id": str(doc["_id"]),
        "slug": doc["slug"],
        "owner_user_id": doc.get("owner_user_id"),
        "created_at": now,
        "ip": ip,
        "user_agent": user_agent,
        "referrer": referrer,
        "referrer_host": _referrer_host(referrer),
        "country": country or "Unknown",
        "device": _device_from_ua(user_agent),
        "visitor_hash": visitor_hash,
    }
    await db.clicks.insert_one(click)
    await db.links.update_one({"_id": doc["_id"]}, {"$inc": {"clicks": 1}})
    new_clicks = doc.get("clicks", 0) + 1
    if doc.get("click_limit") is not None and new_clicks >= doc["click_limit"]:
        await db.links.update_one({"_id": doc["_id"]}, {"$set": {"status": "expired"}})
    return doc["url"]
