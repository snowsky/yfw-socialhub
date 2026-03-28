from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional, List
from app.database import get_db
from app.models import Platform, PostStatus
from app.schemas import PostCreate, PostUpdate, PostResponse, StatsResponse
import app.crud as crud

router = APIRouter()


@router.get("/posts", response_model=List[PostResponse])
async def list_posts(
    platform: Optional[Platform] = Query(None),
    status: Optional[PostStatus] = Query(None),
    tag: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: AsyncSession = Depends(get_db),
):
    return await crud.get_posts(db, platform=platform, status=status, tag=tag, search=search, skip=skip, limit=limit)


@router.post("/posts", response_model=PostResponse, status_code=201)
async def create_post(post_in: PostCreate, db: AsyncSession = Depends(get_db)):
    return await crud.create_post(db, post_in)


@router.get("/posts/{post_id}", response_model=PostResponse)
async def get_post(post_id: int, db: AsyncSession = Depends(get_db)):
    post = await crud.get_post(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post


@router.put("/posts/{post_id}", response_model=PostResponse)
async def update_post(post_id: int, post_in: PostUpdate, db: AsyncSession = Depends(get_db)):
    post = await crud.get_post(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return await crud.update_post(db, post, post_in)


@router.delete("/posts/{post_id}", status_code=204)
async def delete_post(post_id: int, db: AsyncSession = Depends(get_db)):
    post = await crud.get_post(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    await crud.delete_post(db, post)


@router.get("/stats", response_model=StatsResponse)
async def get_stats(db: AsyncSession = Depends(get_db)):
    return await crud.get_stats(db)


@router.get("/platforms")
async def get_platforms():
    return [p.value for p in Platform]


@router.get("/statuses")
async def get_statuses():
    return [s.value for s in PostStatus]
