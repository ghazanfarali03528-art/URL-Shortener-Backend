from motor.motor_asyncio import AsyncIOMotorClient

from app.core.config import settings

client: AsyncIOMotorClient | None = None


def get_client() -> AsyncIOMotorClient:
    global client
    if client is None:
        client = AsyncIOMotorClient(settings.mongodb_uri)
    return client


def get_db():
    return get_client()[settings.mongodb_db]


async def ensure_indexes() -> None:
    db = get_db()
    await db.users.create_index("email", unique=True)
    await db.links.create_index("slug", unique=True)
    await db.links.create_index("owner_user_id")
    await db.links.create_index("owner_anon_id")
    await db.links.create_index("created_at")
    await db.clicks.create_index("link_id")
    await db.clicks.create_index("created_at")
    await db.clicks.create_index([("link_id", 1), ("created_at", 1)])


async def close_client() -> None:
    global client
    if client is not None:
        client.close()
        client = None
