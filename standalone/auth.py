"""
Standalone authentication — local-only, no dependence on the main YFW app.
"""
from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Optional

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import APIKeyHeader, HTTPAuthorizationCredentials, HTTPBearer

from .config import Settings, get_settings

_api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)
_bearer = HTTPBearer(auto_error=False)


@dataclass
class StandaloneUser:
    email: str
    api_key: str
    id: Optional[int] = None
    tenant_id: Optional[str] = None


async def get_current_user(
    request: Request,
    api_key_header: Optional[str] = Depends(_api_key_header),
    bearer: Optional[HTTPAuthorizationCredentials] = Depends(_bearer),
    settings: Settings = Depends(get_settings),
) -> StandaloneUser:
    """
    Validates the local API key provided in the environment.
    If SOCIALHUB_API_KEY is empty, it allows all requests (useful for local dev).
    """
    local_key = os.getenv("SOCIALHUB_API_KEY", "")
    
    # If no key is configured in the environment, we allow all requests (fully standalone).
    if not local_key:
        return StandaloneUser(email="admin@standalone", api_key="none")

    provided_key = api_key_header or (bearer.credentials if bearer else None)

    if provided_key != local_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid SocialHub API Key.",
        )

    return StandaloneUser(email="admin@standalone", api_key=provided_key)
