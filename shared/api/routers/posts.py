from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from ..database import get_db
from ..models import Platform, PostStatus, PostPublication, PublicationStatus
from ..schemas import (
    PostCreate,
    PostUpdate,
    PostResponse,
    StatsResponse,
    PublishPostRequest,
    PostPublicationResponse,
)
from ..services.publish_registry import get_publisher
from .. import crud as crud

posts_router = APIRouter(tags=["posts"])
OWNER_KEY = "local-user"


@posts_router.get("/posts", response_model=List[PostResponse])
def list_posts(
    platform: Optional[Platform] = Query(None),
    status: Optional[PostStatus] = Query(None),
    tag: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    return crud.get_posts(db, platform=platform, status=status, tag=tag, search=search, skip=skip, limit=limit)


@posts_router.post("/posts", response_model=PostResponse, status_code=201)
def create_post(post_in: PostCreate, db: Session = Depends(get_db)):
    return crud.create_post(db, post_in)


@posts_router.get("/posts/{post_id}", response_model=PostResponse)
def get_post(post_id: int, db: Session = Depends(get_db)):
    post = crud.get_post(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post


@posts_router.put("/posts/{post_id}", response_model=PostResponse)
def update_post(post_id: int, post_in: PostUpdate, db: Session = Depends(get_db)):
    post = crud.get_post(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return crud.update_post(db, post, post_in)


@posts_router.delete("/posts/{post_id}", status_code=204)
def delete_post(post_id: int, db: Session = Depends(get_db)):
    post = crud.get_post(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    crud.delete_post(db, post)


@posts_router.post("/posts/{post_id}/publish", response_model=PostPublicationResponse)
def publish_post(post_id: int, payload: PublishPostRequest, db: Session = Depends(get_db)):
    post = crud.get_post(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    account = crud.get_connected_account(db, payload.connected_account_id, OWNER_KEY)
    if not account:
        raise HTTPException(status_code=404, detail="Connected account not found")
    if account.platform != post.platform:
        raise HTTPException(status_code=400, detail="Connected account does not match the post platform")

    publisher = get_publisher(post.platform)
    validation_errors = publisher.validate_post(post)
    if validation_errors:
        raise HTTPException(status_code=400, detail=validation_errors)

    publication = PostPublication(
        post_id=post.id,
        connected_account_id=account.id,
        status=PublicationStatus.PUBLISHING,
    )
    db.add(publication)
    db.commit()
    db.refresh(publication)

    try:
        result = publisher.publish(post, account)
        publication.status = PublicationStatus.PUBLISHED
        publication.remote_post_id = result.remote_post_id
        publication.remote_url = result.remote_url
        publication.request_payload = result.request_payload
        publication.response_payload = result.response_payload
        publication.published_at = datetime.now(timezone.utc)
        post.status = PostStatus.PUBLISHED
        post.published_at = publication.published_at
        db.commit()
        db.refresh(publication)
        return publication
    except Exception as exc:
        publication.status = PublicationStatus.FAILED
        publication.error_message = str(exc)
        publication.published_at = None
        db.commit()
        db.refresh(publication)
        raise HTTPException(status_code=502, detail=f"Publish failed: {exc}")


@posts_router.get("/posts/{post_id}/publications", response_model=List[PostPublicationResponse])
def get_post_publications(post_id: int, db: Session = Depends(get_db)):
    post = crud.get_post(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return crud.list_post_publications(db, post_id)


@posts_router.get("/stats", response_model=StatsResponse)
def get_stats(db: Session = Depends(get_db)):
    return crud.get_stats(db)


@posts_router.get("/platforms")
def get_platforms():
    return [p.value for p in Platform]


@posts_router.get("/statuses")
def get_statuses():
    return [s.value for s in PostStatus]
