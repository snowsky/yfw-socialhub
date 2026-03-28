from sqlalchemy import Column, String, Text, DateTime, Enum as SAEnum, Integer, func
from sqlalchemy.dialects.postgresql import ARRAY
from app.database import Base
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
