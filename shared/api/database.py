from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
import os

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+asyncpg://socialhub:socialhub_pass@db:5432/socialhub")
if DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://", 1)

engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)

try:
    # Try importing the host's Base from the known path
    from core.models.models_per_tenant import Base
except ImportError:
    # Fallback for standalone development
    from sqlalchemy.orm import DeclarativeBase
    class Base(DeclarativeBase):
        pass

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
