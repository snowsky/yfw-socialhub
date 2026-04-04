import os
from urllib.parse import urlencode

import httpx

from services.publishers.base import PlatformPublisher, PublishResult
from services.token_crypto import decrypt_token


class LinkedInPublisher(PlatformPublisher):
    def __init__(self) -> None:
        self.client_id = os.getenv("LINKEDIN_CLIENT_ID", "")
        self.client_secret = os.getenv("LINKEDIN_CLIENT_SECRET", "")
        self.redirect_uri = os.getenv("LINKEDIN_REDIRECT_URI", "")
        self.api_version = os.getenv("LINKEDIN_API_VERSION", "202503")
        self.authorize_url = "https://www.linkedin.com/oauth/v2/authorization"
        self.token_url = "https://www.linkedin.com/oauth/v2/accessToken"
        self.userinfo_url = "https://api.linkedin.com/v2/userinfo"
        self.posts_url = "https://api.linkedin.com/rest/posts"

    def get_authorization_url(self, state: str) -> str:
        query = urlencode(
            {
                "response_type": "code",
                "client_id": self.client_id,
                "redirect_uri": self.redirect_uri,
                "state": state,
                "scope": "openid profile email w_member_social",
            }
        )
        return f"{self.authorize_url}?{query}"

    def exchange_code(self, code: str) -> dict[str, str | int | None]:
        with httpx.Client(timeout=20.0) as client:
            response = client.post(
                self.token_url,
                data={
                    "grant_type": "authorization_code",
                    "code": code,
                    "redirect_uri": self.redirect_uri,
                    "client_id": self.client_id,
                    "client_secret": self.client_secret,
                },
                headers={"Content-Type": "application/x-www-form-urlencoded"},
            )
            response.raise_for_status()
            return response.json()

    def refresh_token(self, refresh_token: str) -> dict[str, str | int | None]:
        with httpx.Client(timeout=20.0) as client:
            response = client.post(
                self.token_url,
                data={
                    "grant_type": "refresh_token",
                    "refresh_token": refresh_token,
                    "client_id": self.client_id,
                    "client_secret": self.client_secret,
                },
                headers={"Content-Type": "application/x-www-form-urlencoded"},
            )
            response.raise_for_status()
            return response.json()

    def validate_post(self, post: object) -> list[str]:
        errors: list[str] = []
        content = getattr(post, "content", "")
        if not content:
            errors.append("LinkedIn posts require content.")
        if len(content) > 3000:
            errors.append("LinkedIn post commentary must be 3000 characters or fewer.")
        return errors

    def publish(self, post: object, account: object) -> PublishResult:
        token = decrypt_token(getattr(account, "access_token_encrypted"))
        metadata = getattr(account, "metadata_json", {}) or {}
        member_id = metadata.get("linkedin_member_id")
        if not member_id:
            raise ValueError("Connected LinkedIn account is missing a member id")

        payload = {
            "author": f"urn:li:person:{member_id}",
            "commentary": getattr(post, "content"),
            "visibility": "PUBLIC",
            "distribution": {
                "feedDistribution": "MAIN_FEED",
                "targetEntities": [],
                "thirdPartyDistributionChannels": [],
            },
            "lifecycleState": "PUBLISHED",
            "isReshareDisabledByAuthor": False,
        }

        with httpx.Client(timeout=20.0) as client:
            response = client.post(
                self.posts_url,
                json=payload,
                headers={
                    "Authorization": f"Bearer {token}",
                    "LinkedIn-Version": self.api_version,
                    "X-Restli-Protocol-Version": "2.0.0",
                    "Content-Type": "application/json",
                },
            )
            response.raise_for_status()
            response_payload = {}
            if response.content:
                try:
                    response_payload = response.json()
                except ValueError:
                    response_payload = {}

        remote_post_id = response.headers.get("x-restli-id") or response.headers.get("X-RestLi-Id")
        remote_url = f"https://www.linkedin.com/feed/update/{remote_post_id}" if remote_post_id else None

        return PublishResult(
            remote_post_id=remote_post_id,
            remote_url=remote_url,
            request_payload=payload,
            response_payload=response_payload,
        )
