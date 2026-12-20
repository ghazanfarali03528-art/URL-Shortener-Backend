from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, HttpUrl, field_validator


class LinkCreate(BaseModel):
    url: HttpUrl
    custom_slug: str | None = Field(default=None, min_length=3, max_length=64, pattern=r"^[A-Za-z0-9_-]+$")
    title: str | None = Field(default=None, max_length=200)
    tags: list[str] = Field(default_factory=list)
    expiry: datetime | None = None
    click_limit: int | None = Field(default=None, ge=1, le=1_000_000)
    anon_id: str | None = None

    @field_validator("url")
    @classmethod
    def validate_url_length(cls, value: HttpUrl) -> HttpUrl:
        if len(str(value)) > 2048:
            raise ValueError("URL is too long")
        return value

    @field_validator("tags")
    @classmethod
    def validate_tags(cls, value: list[str]) -> list[str]:
        cleaned = []
        for tag in value:
            tag = tag.strip()
            if not tag:
                continue
            if len(tag) > 24:
                raise ValueError("Tag is too long")
            cleaned.append(tag)
        if len(cleaned) > 10:
            raise ValueError("Too many tags")
        return cleaned


class LinkUpdate(BaseModel):
    url: HttpUrl | None = None
    custom_slug: str | None = Field(default=None, min_length=3, max_length=64, pattern=r"^[A-Za-z0-9_-]+$")
    title: str | None = Field(default=None, max_length=200)
    tags: list[str] | None = None
    expiry: datetime | None = None
    click_limit: int | None = Field(default=None, ge=1, le=1_000_000)
    status: Literal["active", "paused"] | None = None

    @field_validator("url")
    @classmethod
    def validate_url_length(cls, value: HttpUrl | None) -> HttpUrl | None:
        if value is not None and len(str(value)) > 2048:
            raise ValueError("URL is too long")
        return value

    @field_validator("tags")
    @classmethod
    def validate_tags(cls, value: list[str] | None) -> list[str] | None:
        if value is None:
            return value
        cleaned = []
        for tag in value:
            tag = tag.strip()
            if not tag:
                continue
            if len(tag) > 24:
                raise ValueError("Tag is too long")
            cleaned.append(tag)
        if len(cleaned) > 10:
            raise ValueError("Too many tags")
        return cleaned


class LinkOut(BaseModel):
    id: str
    slug: str
    url: str
    title: str | None = None
    tags: list[str] = []
    expiry: datetime | None = None
    click_limit: int | None = None
    clicks: int = 0
    status: str = "active"
    created_at: datetime
    owner_user_id: str | None = None
    owner_anon_id: str | None = None


class LinkCreateResponse(BaseModel):
    link: LinkOut
    anon_id: str | None = None


class LinkListResponse(BaseModel):
    items: list[LinkOut]
    total: int
    page: int
    page_size: int
