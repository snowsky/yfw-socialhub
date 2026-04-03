from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from sqlalchemy.dialects.postgresql import array
from typing import Optional, List
from shared.api.models import Post, Platform, PostStatus, ConnectedAccount, PostPublication
from shared.api.schemas import PostCreate, PostUpdate


async def get_posts(
    db: AsyncSession,
    platform: Optional[Platform] = None,
    status: Optional[PostStatus] = None,
    tag: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
) -> List[Post]:
    q = select(Post)
    if platform:
        q = q.where(Post.platform == platform)
    if status:
        q = q.where(Post.status == status)
    if tag:
        q = q.where(Post.tags.contains(array([tag])))
    if search:
        term = f"%{search}%"
        q = q.where(Post.title.ilike(term) | Post.content.ilike(term))
    q = q.order_by(desc(Post.updated_at)).offset(skip).limit(limit)
    result = await db.execute(q)
    return result.scalars().all()


async def get_post(db: AsyncSession, post_id: int) -> Optional[Post]:
    result = await db.execute(select(Post).where(Post.id == post_id))
    return result.scalar_one_or_none()


async def create_post(db: AsyncSession, post_in: PostCreate) -> Post:
    post = Post(**post_in.model_dump())
    db.add(post)
    await db.commit()
    await db.refresh(post)
    return post


async def update_post(db: AsyncSession, post: Post, post_in: PostUpdate) -> Post:
    data = post_in.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(post, field, value)
    await db.commit()
    await db.refresh(post)
    return post


async def delete_post(db: AsyncSession, post: Post) -> None:
    await db.delete(post)
    await db.commit()


async def list_connected_accounts(db: AsyncSession, owner_key: str = 'local-user') -> List[ConnectedAccount]:
    result = await db.execute(
        select(ConnectedAccount)
        .where(ConnectedAccount.owner_key == owner_key)
        .order_by(ConnectedAccount.platform, ConnectedAccount.account_label)
    )
    return result.scalars().all()


async def get_connected_account(db: AsyncSession, account_id: int, owner_key: str = 'local-user') -> Optional[ConnectedAccount]:
    result = await db.execute(
        select(ConnectedAccount)
        .where(ConnectedAccount.id == account_id, ConnectedAccount.owner_key == owner_key)
    )
    return result.scalar_one_or_none()


async def get_connected_account_by_platform(db: AsyncSession, platform: Platform, owner_key: str = 'local-user') -> Optional[ConnectedAccount]:
    result = await db.execute(
        select(ConnectedAccount)
        .where(ConnectedAccount.platform == platform, ConnectedAccount.owner_key == owner_key)
        .order_by(desc(ConnectedAccount.updated_at))
    )
    return result.scalars().first()


async def create_connected_account(
    db: AsyncSession,
    *,
    owner_key: str,
    platform: Platform,
    account_label: str,
    access_token_encrypted: str,
    refresh_token_encrypted: Optional[str],
    token_expires_at,
    scopes: List[str],
    metadata_json: dict,
) -> ConnectedAccount:
    existing = await get_connected_account_by_platform(db, platform, owner_key)
    if existing:
        existing.account_label = account_label
        existing.access_token_encrypted = access_token_encrypted
        existing.refresh_token_encrypted = refresh_token_encrypted
        existing.token_expires_at = token_expires_at
        existing.scopes = scopes
        existing.metadata_json = metadata_json
        await db.commit()
        await db.refresh(existing)
        return existing

    account = ConnectedAccount(
        owner_key=owner_key,
        platform=platform,
        account_label=account_label,
        access_token_encrypted=access_token_encrypted,
        refresh_token_encrypted=refresh_token_encrypted,
        token_expires_at=token_expires_at,
        scopes=scopes,
        metadata_json=metadata_json,
    )
    db.add(account)
    await db.commit()
    await db.refresh(account)
    return account


async def delete_connected_account(db: AsyncSession, account: ConnectedAccount) -> None:
    await db.delete(account)
    await db.commit()


async def create_post_publication(db: AsyncSession, publication: PostPublication) -> PostPublication:
    db.add(publication)
    await db.commit()
    await db.refresh(publication)
    return publication


async def list_post_publications(db: AsyncSession, post_id: int) -> List[PostPublication]:
    result = await db.execute(
        select(PostPublication)
        .where(PostPublication.post_id == post_id)
        .order_by(desc(PostPublication.created_at))
    )
    return result.scalars().all()


async def get_stats(db: AsyncSession) -> dict:
    total = await db.scalar(select(func.count(Post.id)))

    by_platform_rows = await db.execute(
        select(Post.platform, func.count(Post.id)).group_by(Post.platform)
    )
    by_platform = [{"platform": r[0].value, "count": r[1]} for r in by_platform_rows]

    by_status_rows = await db.execute(
        select(Post.status, func.count(Post.id)).group_by(Post.status)
    )
    by_status = [{"status": r[0].value, "count": r[1]} for r in by_status_rows]

    recent_rows = await db.execute(
        select(Post).order_by(desc(Post.created_at)).limit(5)
    )
    recent = recent_rows.scalars().all()

    return {
        "total_posts": total or 0,
        "by_platform": by_platform,
        "by_status": by_status,
        "recent_posts": recent,
    }
