import os
from urllib.parse import urlencode

import httpx

from shared.api.services.publishers.base import PlatformPublisher, PublishResult
from shared.api.services.token_crypto import decrypt_token


class RedditPublisher(PlatformPublisher):
    authorize_url = "https://www.reddit.com/api/v1/authorize"
    token_url = "https://www.reddit.com/api/v1/access_token"
    api_base_url = "https://oauth.reddit.com"

    def __init__(self) -> None:
        self.client_id = os.getenv("REDDIT_CLIENT_ID", "")
        self.client_secret = os.getenv("REDDIT_CLIENT_SECRET", "")
        self.redirect_uri = os.getenv("REDDIT_REDIRECT_URI", "")

    async def get_authorization_url(self, state: str) -> str:
        query = urlencode(
            {
                "client_id": self.client_id,
                "response_type": "code",
                "state": state,
                "redirect_uri": self.redirect_uri,
                "duration": "permanent",
                "scope": "identity submit read",
            }
        )
        return f"{self.authorize_url}?{query}"

    async def exchange_code(self, code: str) -> dict[str, str | int | None]:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.post(
                self.token_url,
                data={
                    "grant_type": "authorization_code",
                    "code": code,
                    "redirect_uri": self.redirect_uri,
                },
                auth=(self.client_id, self.client_secret),
                headers={"User-Agent": "yfw-socialhub/1.0"},
            )
            response.raise_for_status()
            return response.json()

    async def refresh_token(self, refresh_token: str) -> dict[str, str | int | None]:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.post(
                self.token_url,
                data={
                    "grant_type": "refresh_token",
                    "refresh_token": refresh_token,
                },
                auth=(self.client_id, self.client_secret),
                headers={"User-Agent": "yfw-socialhub/1.0"},
            )
            response.raise_for_status()
            return response.json()

    async def validate_post(self, post: object) -> list[str]:
        errors: list[str] = []
        title = getattr(post, "title", "")
        content = getattr(post, "content", "")

        if not title:
            errors.append("Reddit requires a title.")
        if len(title) > 300:
            errors.append("Reddit titles must be 300 characters or fewer.")
        if not content:
            errors.append("Reddit posts require content.")

        return errors

    async def publish(self, post: object, account: object) -> PublishResult:
        token = decrypt_token(getattr(account, "access_token_encrypted"))
        subreddit = getattr(post, "custom_platform", None) or "test"
        payload = {
            "sr": subreddit,
            "kind": "self",
            "title": getattr(post, "title"),
            "text": getattr(post, "content"),
            "resubmit": True,
            "api_type": "json",
        }

        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.post(
                f"{self.api_base_url}/api/submit",
                data=payload,
                headers={
                    "Authorization": f"Bearer {token}",
                    "User-Agent": "yfw-socialhub/1.0",
                },
            )
            response.raise_for_status()
            response_payload = response.json()

        submission_data = response_payload.get("json", {}).get("data", {})
        url = submission_data.get("url")
        name = submission_data.get("name")

        return PublishResult(
            remote_post_id=name,
            remote_url=url,
            request_payload=payload,
            response_payload=response_payload,
        )
