"""
Standalone FastAPI entry point for SocialHub.

Run with:
    uvicorn standalone.main:app --reload --port 8001

Or via Docker Compose:
    docker-compose -f standalone/docker/compose.yml up
"""
import sys
from pathlib import Path

# Ensure repo root is on sys.path so shared/ and standalone/ are importable
sys.path.insert(0, str(Path(__file__).parent.parent))

# Load settings early so SOCIALHUB_DATABASE_URL is set before shared/api/database.py initialises
from standalone.config import get_settings  # noqa: E402

settings = get_settings()

from fastapi import FastAPI  # noqa: E402
from fastapi.middleware.cors import CORSMiddleware  # noqa: E402

from shared.api.database import create_tables  # noqa: E402
from shared.api.routers.posts import posts_router  # noqa: E402
from shared.api.routers.accounts import accounts_router  # noqa: E402

PLUGIN_PREFIX = "/api/v1/socialhub"

app = FastAPI(
    title="SocialHub — Standalone",
    description="Social media post scheduler and publisher, deployable as a standalone service.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(posts_router, prefix=PLUGIN_PREFIX)
app.include_router(accounts_router, prefix=PLUGIN_PREFIX)


@app.on_event("startup")
def startup():
    create_tables()


@app.get("/health")
def health():
    return {"status": "ok", "service": "yfw-socialhub"}
