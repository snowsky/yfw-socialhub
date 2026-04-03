from sqlalchemy import Column, String, Text, DateTime, Enum as SAEnum, Integer, ForeignKey, func
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import relationship
from shared.api.database import Base
import enum


class Platform(str, enum.Enum):
    REDDIT = "reddit"
    LINKEDIN = "linkedin"
    HACKER_NEWS = "hacker_news"
    LOBSTERS = "lobsters"
    DEV_TO = "dev_to"
    TWITTER_X = "twitter_x"
    INSTAGRAM = "instagram"
    FACEBOOK = "facebook"
    TIKTOK = "tiktok"
    CUSTOM = "custom"


class PostStatus(str, enum.Enum):
    DRAFT = "draft"
    SCHEDULED = "scheduled"
    PUBLISHED = "published"
    ARCHIVED = "archived"


class PublicationStatus(str, enum.Enum):
    PENDING = "pending"
    PUBLISHING = "publishing"
    PUBLISHED = "published"
    FAILED = "failed"


class Post(Base):
    __tablename__ = "posts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(500), nullable=False)
    content = Column(Text, nullable=False)
    platform = Column(SAEnum(Platform, values_callable=lambda x: [e.value for e in x]), nullable=False, index=True)
    custom_platform = Column(String(100), nullable=True)
    status = Column(SAEnum(PostStatus, values_callable=lambda x: [e.value for e in x]), nullable=False, default=PostStatus.DRAFT, index=True)
    tags = Column(ARRAY(String), nullable=False, default=list)
    url = Column(String(2000), nullable=True)
    notes = Column(Text, nullable=True)
    scheduled_at = Column(DateTime(timezone=True), nullable=True, index=True)
    published_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    publications = relationship("PostPublication", back_populates="post", cascade="all, delete-orphan")


class ConnectedAccount(Base):
    __tablename__ = "connected_accounts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    owner_key = Column(String(100), nullable=False, index=True, default="local-user")
    platform = Column(SAEnum(Platform, values_callable=lambda x: [e.value for e in x]), nullable=False, index=True)
    account_label = Column(String(255), nullable=False)
    access_token_encrypted = Column(Text, nullable=False)
    refresh_token_encrypted = Column(Text, nullable=True)
    token_expires_at = Column(DateTime(timezone=True), nullable=True)
    scopes = Column(ARRAY(String), nullable=False, default=list)
    metadata_json = Column(JSONB, nullable=False, default=dict)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    publications = relationship("PostPublication", back_populates="connected_account", cascade="all, delete-orphan")


class PostPublication(Base):
    __tablename__ = "post_publications"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    post_id = Column(Integer, ForeignKey("posts.id", ondelete="CASCADE"), nullable=False, index=True)
    connected_account_id = Column(Integer, ForeignKey("connected_accounts.id", ondelete="CASCADE"), nullable=False, index=True)
    status = Column(
        SAEnum(PublicationStatus, values_callable=lambda x: [e.value for e in x]),
        nullable=False,
        default=PublicationStatus.PENDING,
        index=True,
    )
    remote_post_id = Column(String(255), nullable=True)
    remote_url = Column(String(2000), nullable=True)
    error_message = Column(Text, nullable=True)
    request_payload = Column(JSONB, nullable=True)
    response_payload = Column(JSONB, nullable=True)
    published_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    post = relationship("Post", back_populates="publications")
    connected_account = relationship("ConnectedAccount", back_populates="publications")
