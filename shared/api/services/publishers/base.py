from dataclasses import dataclass, field
from typing import Any, Protocol


@dataclass(slots=True)
class PublishResult:
    remote_post_id: str | None = None
    remote_url: str | None = None
    request_payload: dict[str, Any] = field(default_factory=dict)
    response_payload: dict[str, Any] = field(default_factory=dict)


class PlatformPublisher(Protocol):
    async def get_authorization_url(self, state: str) -> str: ...
    async def exchange_code(self, code: str) -> dict[str, Any]: ...
    async def refresh_token(self, refresh_token: str) -> dict[str, Any]: ...
    async def validate_post(self, post: Any) -> list[str]: ...
    async def publish(self, post: Any, account: Any) -> PublishResult: ...
