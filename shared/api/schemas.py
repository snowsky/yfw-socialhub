from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from shared.api.models import Platform, PostStatus, PublicationStatus


class PostBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=500)
    content: str = Field(..., min_length=1)
    platform: Platform
    custom_platform: Optional[str] = Field(None, max_length=100)
    status: PostStatus = PostStatus.DRAFT
    tags: List[str] = []
    url: Optional[str] = Field(None, max_length=2000)
    notes: Optional[str] = None
    scheduled_at: Optional[datetime] = None
    published_at: Optional[datetime] = None


class PostCreate(PostBase):
    pass


class PostUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=500)
    content: Optional[str] = Field(None, min_length=1)
    platform: Optional[Platform] = None
    custom_platform: Optional[str] = Field(None, max_length=100)
    status: Optional[PostStatus] = None
    tags: Optional[List[str]] = None
    url: Optional[str] = Field(None, max_length=2000)
    notes: Optional[str] = None
    scheduled_at: Optional[datetime] = None
    published_at: Optional[datetime] = None


class PostResponse(PostBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class PlatformStat(BaseModel):
    platform: str
    count: int


class StatusStat(BaseModel):
    status: str
    count: int


class StatsResponse(BaseModel):
    total_posts: int
    by_platform: List[PlatformStat]
    by_status: List[StatusStat]
    recent_posts: List[PostResponse]


class OAuthStartResponse(BaseModel):
    authorization_url: str


class ConnectedAccountResponse(BaseModel):
    id: int
    owner_key: str
    platform: Platform
    account_label: str
    token_expires_at: Optional[datetime]
    scopes: List[str]
    metadata_json: dict
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class PublishPostRequest(BaseModel):
    connected_account_id: int


class PostPublicationResponse(BaseModel):
    id: int
    post_id: int
    connected_account_id: int
    status: PublicationStatus
    remote_post_id: Optional[str]
    remote_url: Optional[str]
    error_message: Optional[str]
    request_payload: Optional[dict]
    response_payload: Optional[dict]
    published_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
