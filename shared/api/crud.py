from sqlalchemy.orm import Session
from sqlalchemy import select, func, desc, or_
from sqlalchemy.dialects.postgresql import array
from typing import Optional, List
from .models import Post, Platform, PostStatus, ConnectedAccount, PostPublication
from .schemas import PostCreate, PostUpdate


def get_posts(
    db: Session,
    platform: Optional[Platform] = None,
    status: Optional[PostStatus] = None,
    tag: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
) -> List[Post]:
    q = db.query(Post)
    if platform:
        q = q.filter(Post.platform == platform)
    if status:
        q = q.filter(Post.status == status)
    if tag:
        # Use a more database-agnostic approach for tags list filtering if possible, 
        # but sticking to sqlalchemy's contains for now.
        q = q.filter(Post.tags.contains([tag]))
    if search:
        term = f"%{search}%"
        q = q.filter(or_(Post.title.ilike(term), Post.content.ilike(term)))
    
    return q.order_by(desc(Post.updated_at)).offset(skip).limit(limit).all()


def get_post(db: Session, post_id: int) -> Optional[Post]:
    return db.query(Post).filter(Post.id == post_id).first()


def create_post(db: Session, post_in: PostCreate) -> Post:
    post = Post(**post_in.model_dump())
    db.add(post)
    db.commit()
    db.refresh(post)
    return post


def update_post(db: Session, post: Post, post_in: PostUpdate) -> Post:
    data = post_in.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(post, field, value)
    db.commit()
    db.refresh(post)
    return post


def delete_post(db: Session, post: Post) -> None:
    db.delete(post)
    db.commit()


def list_connected_accounts(db: Session, owner_key: str = 'local-user') -> List[ConnectedAccount]:
    return (
        db.query(ConnectedAccount)
        .filter(ConnectedAccount.owner_key == owner_key)
        .order_by(ConnectedAccount.platform, ConnectedAccount.account_label)
        .all()
    )


def get_connected_account(db: Session, account_id: int, owner_key: str = 'local-user') -> Optional[ConnectedAccount]:
    return (
        db.query(ConnectedAccount)
        .filter(ConnectedAccount.id == account_id, ConnectedAccount.owner_key == owner_key)
        .first()
    )


def get_connected_account_by_platform(db: Session, platform: Platform, owner_key: str = 'local-user') -> Optional[ConnectedAccount]:
    return (
        db.query(ConnectedAccount)
        .filter(ConnectedAccount.platform == platform, ConnectedAccount.owner_key == owner_key)
        .order_by(desc(ConnectedAccount.updated_at))
        .first()
    )


def create_connected_account(
    db: Session,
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
    existing = get_connected_account_by_platform(db, platform, owner_key)
    if existing:
        existing.account_label = account_label
        existing.access_token_encrypted = access_token_encrypted
        existing.refresh_token_encrypted = refresh_token_encrypted
        existing.token_expires_at = token_expires_at
        existing.scopes = scopes
        existing.metadata_json = metadata_json
        db.commit()
        db.refresh(existing)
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
    db.commit()
    db.refresh(account)
    return account


def delete_connected_account(db: Session, account: ConnectedAccount) -> None:
    db.delete(account)
    db.commit()


def create_post_publication(db: Session, publication: PostPublication) -> PostPublication:
    db.add(publication)
    db.commit()
    db.refresh(publication)
    return publication


def list_post_publications(db: Session, post_id: int) -> List[PostPublication]:
    return (
        db.query(PostPublication)
        .filter(PostPublication.post_id == post_id)
        .order_by(desc(PostPublication.created_at))
        .all()
    )


def get_stats(db: Session) -> dict:
    total = db.query(func.count(Post.id)).scalar()

    by_platform_rows = (
        db.query(Post.platform, func.count(Post.id))
        .group_by(Post.platform)
        .all()
    )
    by_platform = [{"platform": r[0].value, "count": r[1]} for r in by_platform_rows]

    by_status_rows = (
        db.query(Post.status, func.count(Post.id))
        .group_by(Post.status)
        .all()
    )
    by_status = [{"status": r[0].value, "count": r[1]} for r in by_status_rows]

    recent = (
        db.query(Post)
        .order_by(desc(Post.created_at))
        .limit(5)
        .all()
    )

    return {
        "total_posts": total or 0,
        "by_platform": by_platform,
        "by_status": by_status,
        "recent_posts": recent,
    }
