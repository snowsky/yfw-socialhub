"""
SocialHub FastAPI entry point.

Standalone mode:  docker-compose up
Sidecar mode:     docker-compose -f docker-compose.yml -f ../yfw-socialhub/docker-compose.plugin.yml up

Run locally:
    uvicorn main:app --reload --port 8000
"""
import json
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import get_settings
from database import create_tables
from routers.posts import posts_router
from routers.accounts import accounts_router

settings = get_settings()

PLUGIN_PREFIX = "/api/v1/socialhub"
_PLUGIN_MANIFEST = json.loads((Path(__file__).parent.parent / "plugin.json").read_text())

app = FastAPI(
    title="SocialHub",
    description="Social media post scheduler and publisher.",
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


@app.get("/plugin.json")
def plugin_manifest():
    """Standard sidecar discovery endpoint — consumed by the main app's plugin loader."""
    return _PLUGIN_MANIFEST
