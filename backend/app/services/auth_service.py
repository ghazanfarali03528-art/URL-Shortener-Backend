import secrets
import string
from datetime import datetime, timezone
from urllib.parse import urlparse

from fastapi import HTTPException, status

from app.core.security import hash_password, verify_password
from app.db.utils import serialize_doc


ALPHABET = string.ascii_letters + string.digits


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def generate_slug(length: int = 7) -> str:
    return "".join(secrets.choice(ALPHABET) for _ in range(length))


def generate_anon_id() -> str:
    return "anon_" + secrets.token_hex(12)


def normalize_url(url: str) -> str:
    url = url.strip()
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid URL")
    return url


async def ensure_unique_slug(db, slug: str) -> None:
    existing = await db.links.find_one({"slug": slug})
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Slug already in use")


async def create_user(db, *, email: str, password: str, name: str | None) -> dict:
    existing = await db.users.find_one({"email": email.lower()})
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")
    doc = {
        "email": email.lower(),
        "name": name,
        "password_hash": hash_password(password),
        "created_at": utcnow(),
    }
    res = await db.users.insert_one(doc)
    doc["_id"] = res.inserted_id
    return serialize_doc(doc)


async def authenticate_user(db, *, email: str, password: str) -> dict:
    user = await db.users.find_one({"email": email.lower()})
    if not user or not verify_password(password, user["password_hash"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    return serialize_doc(user)


async def transfer_anon_links(db, *, anon_id: str | None, user_id: str) -> int:
    if not anon_id:
        return 0
    res = await db.links.update_many(
        {"owner_anon_id": anon_id, "owner_user_id": None},
        {"$set": {"owner_user_id": user_id, "owner_anon_id": None}},
    )
    return res.modified_count
