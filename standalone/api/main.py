from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from shared.api.routers.posts import router as posts_router
from shared.api.routers.accounts import router as accounts_router

app = FastAPI(title="SocialHub Standalone API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://frontend:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Use prefix="api" for standalone compatibility with original frontend expectations
app.include_router(posts_router, prefix="/api")
app.include_router(accounts_router, prefix="/api")


@app.get("/health")
async def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
