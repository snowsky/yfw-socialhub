from dataclasses import dataclass, field
from typing import Any, Protocol


@dataclass(slots=True)
class PublishResult:
    remote_post_id: str | None = None
    remote_url: str | None = None
    request_payload: dict[str, Any] = field(default_factory=dict)
    response_payload: dict[str, Any] = field(default_factory=dict)


class PlatformPublisher(Protocol):
    def get_authorization_url(self, state: str) -> str: ...
    def exchange_code(self, code: str) -> dict[str, Any]: ...
    def refresh_token(self, refresh_token: str) -> dict[str, Any]: ...
    def validate_post(self, post: Any) -> list[str]: ...
    def publish(self, post: Any, account: Any) -> PublishResult: ...
