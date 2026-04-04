"""
Self-contained database setup for yfw-socialhub.

Works in both plugin and standalone mode. Configure via the
SOCIALHUB_DATABASE_URL environment variable (defaults to SQLite).
"""
from __future__ import annotations

import os
from typing import Generator, Optional

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

_engine = None
_SessionLocal = None


class Base(DeclarativeBase):
    pass


def _get_url() -> str:
    # Use SOCIALHUB_DATABASE_URL to match the prefixing pattern of Surveys
    return os.environ.get("SOCIALHUB_DATABASE_URL", "sqlite:///./socialhub.db")


def _init_engine():
    global _engine, _SessionLocal
    if _engine is not None:
        return
    url = _get_url()
    # Replace asyncpg with standard postgresql if present
    if url.startswith("postgresql+asyncpg://"):
        url = url.replace("postgresql+asyncpg://", "postgresql://", 1)
    
    connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
    _engine = create_engine(url, connect_args=connect_args)
    _SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=_engine)


def create_tables():
    """Create all socialhub tables. Call once at startup."""
    _init_engine()
    # Import models so they register with Base
    try:
        from .models import Base as _models_base  # noqa: F401
    except (ImportError, ValueError):
        import shared.api.models  # noqa: F401
    
    Base.metadata.create_all(bind=_engine)


def get_db() -> Generator[Optional[Session], None, None]:
    """FastAPI dependency: yields a synchronous DB session."""
    _init_engine()
    db = _SessionLocal()
    try:
        yield db
    finally:
        db.close()
