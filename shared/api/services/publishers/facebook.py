import os
from urllib.parse import urlencode

import httpx

from shared.api.services.publishers.base import PlatformPublisher, PublishResult
from shared.api.services.token_crypto import decrypt_token


class FacebookPublisher(PlatformPublisher):
    api_version = os.getenv("FACEBOOK_API_VERSION", "v22.0")

    def __init__(self) -> None:
        self.client_id = os.getenv("FACEBOOK_APP_ID", "")
        self.client_secret = os.getenv("FACEBOOK_APP_SECRET", "")
        self.redirect_uri = os.getenv("FACEBOOK_REDIRECT_URI", "")
        self.authorize_url = f"https://www.facebook.com/{self.api_version}/dialog/oauth"
        self.token_url = f"https://graph.facebook.com/{self.api_version}/oauth/access_token"
        self.api_base_url = f"https://graph.facebook.com/{self.api_version}"

    async def get_authorization_url(self, state: str) -> str:
        query = urlencode(
            {
                "client_id": self.client_id,
                "redirect_uri": self.redirect_uri,
                "state": state,
                "scope": "public_profile,pages_show_list,pages_manage_posts,pages_read_engagement",
                "response_type": "code",
            }
        )
        return f"{self.authorize_url}?{query}"

    async def exchange_code(self, code: str) -> dict[str, str | int | None]:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.get(
                self.token_url,
                params={
                    "client_id": self.client_id,
                    "client_secret": self.client_secret,
                    "redirect_uri": self.redirect_uri,
                    "code": code,
                },
            )
            response.raise_for_status()
            return response.json()

    async def refresh_token(self, refresh_token: str) -> dict[str, str | int | None]:
        return {"access_token": refresh_token}

    async def validate_post(self, post: object) -> list[str]:
        errors: list[str] = []
        content = getattr(post, "content", "")
        if not content:
            errors.append("Facebook Page posts require content.")
        return errors

    async def publish(self, post: object, account: object) -> PublishResult:
        token = decrypt_token(getattr(account, "access_token_encrypted"))
        metadata = getattr(account, "metadata_json", {}) or {}
        page_id = metadata.get("facebook_page_id")
        page_name = metadata.get("facebook_page_name")
        if not page_id:
            raise ValueError("Connected Facebook Page is missing a page id")

        payload = {
            "message": getattr(post, "content"),
            "access_token": token,
        }

        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.post(f"{self.api_base_url}/{page_id}/feed", data=payload)
            response.raise_for_status()
            response_payload = response.json()

        remote_post_id = response_payload.get("id")
        remote_url = f"https://www.facebook.com/{remote_post_id}" if remote_post_id else None

        return PublishResult(
            remote_post_id=remote_post_id,
            remote_url=remote_url,
            request_payload={"message": payload["message"], "page_id": page_id, "page_name": page_name},
            response_payload=response_payload,
        )
