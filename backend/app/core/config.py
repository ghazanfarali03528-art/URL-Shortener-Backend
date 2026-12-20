from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_db: str = "URL_SHORTENER"
    jwt_secret_key: str = "change-me"
    jwt_algorithm: str = "HS256"
    jwt_expire_days: int = 7
    cors_origins: str = "http://localhost:3000"

    # Abuse protection (demo-safe defaults)
    rate_limit_window_seconds: int = 60
    rate_limit_auth: int = 10
    rate_limit_create_link: int = 20
    rate_limit_api: int = 120
    rate_limit_redirect: int = 120
    max_links_per_user: int = 100
    max_links_per_anon: int = 20
    max_tags_per_link: int = 10
    max_tag_length: int = 24
    max_url_length: int = 2048

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
