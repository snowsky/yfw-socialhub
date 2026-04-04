"""
Standalone configuration via environment variables.
"""
from __future__ import annotations

import os
from functools import lru_cache

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    development_mode: bool = False
    secret_key: str = "change-me-in-production"
    socialhub_database_url: str = "sqlite:///./socialhub_db/socialhub.db"
    socialhub_api_key: str = ""  # If set, all requests must provide this in X-API-Key
    api_port: int = 8001
    cors_origins: list[str] = ["*"]

    model_config = {"env_file": ".env", "extra": "ignore"}


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    # Make the DB URL available for shared/api/database.py
    os.environ["SOCIALHUB_DATABASE_URL"] = settings.socialhub_database_url
    return settings
