# SocialHub — Social Media Post Manager

A full-stack application to manage posts across Reddit, LinkedIn, Hacker News, Lobsters, Dev.to, Twitter/X, Instagram, Facebook, TikTok, and custom platforms.

## Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Frontend | Vite + React 18 + TypeScript            |
| Backend  | FastAPI + SQLAlchemy (async) + Alembic  |
| Database | PostgreSQL 16                           |
| Infra    | Docker Compose                          |

## Quick Start

```bash
# 1. Clone / enter the project
cd socialhub

# 2. Copy env file (edit values if needed)
cp .env.example .env

# 3. Build and start all services
docker compose up --build
```

Then open:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000/docs (Swagger UI)

## Project Structure

```
socialhub/
├── docker-compose.yml
├── .env.example
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── alembic/
│   │   ├── env.py
│   │   ├── script.py.mako
│   │   └── versions/
│   │       └── 0001_initial.py
│   └── app/
│       ├── main.py          # FastAPI app + CORS
│       ├── database.py      # Async SQLAlchemy engine
│       ├── models.py        # Post model + enums
│       ├── schemas.py       # Pydantic v2 schemas
│       ├── crud.py          # DB operations
│       └── routers/
│           └── posts.py     # API routes
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── index.css        # Design tokens + global styles
        ├── api/posts.ts     # Axios API client
        ├── hooks/usePosts.ts # TanStack Query hooks
        ├── types/
        │   ├── index.ts     # TypeScript types
        │   └── config.ts    # Platform/status color config
        ├── components/
        │   ├── layout/
        │   │   ├── Sidebar.tsx
        │   │   └── Sidebar.module.css
        │   └── ui/
        │       ├── Badges.tsx       # PlatformBadge, StatusBadge, Tag
        │       ├── Button.tsx
        │       ├── PostForm.tsx
        │       └── PostForm.module.css
        └── pages/
            ├── Dashboard.tsx / .module.css
            ├── PostList.tsx / .module.css
            ├── PostDetail.tsx / .module.css
            ├── CreatePost.tsx
            ├── EditPost.tsx
            └── PostEditor.module.css
```

## API Endpoints

| Method | Path              | Description                     |
|--------|-------------------|---------------------------------|
| GET    | /api/posts        | List posts (filterable)         |
| POST   | /api/posts        | Create a post                   |
| GET    | /api/posts/{id}   | Get a single post               |
| PUT    | /api/posts/{id}   | Update a post                   |
| DELETE | /api/posts/{id}   | Delete a post                   |
| GET    | /api/stats        | Dashboard statistics            |
| GET    | /api/platforms    | List all supported platforms    |
| GET    | /api/statuses     | List all post statuses          |
| GET    | /health           | Health check                    |

### Query Parameters for GET /api/posts

| Param    | Type   | Example             |
|----------|--------|---------------------|
| platform | string | `?platform=reddit`  |
| status   | string | `?status=draft`     |
| tag      | string | `?tag=python`       |
| search   | string | `?search=tutorial`  |
| skip     | int    | `?skip=0`           |
| limit    | int    | `?limit=50`         |

## Supported Platforms

| Platform    | Value       |
|-------------|-------------|
| Reddit      | reddit      |
| LinkedIn    | linkedin    |
| Hacker News | hacker_news |
| Lobsters    | lobsters    |
| Dev.to      | dev_to      |
| Twitter / X | twitter_x   |
| Instagram   | instagram   |
| Facebook    | facebook    |
| TikTok      | tiktok      |
| Custom      | custom      |

## Post Statuses

- `draft` — Work in progress
- `scheduled` — Queued for publishing
- `published` — Live on the platform
- `archived` — Retired / hidden

## Development (without Docker)

### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
# Set env vars then:
alembic upgrade head
uvicorn app.main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

| Variable           | Default                  | Description              |
|--------------------|--------------------------|--------------------------|
| POSTGRES_USER      | socialhub                | DB username              |
| POSTGRES_PASSWORD  | socialhub_pass           | DB password              |
| POSTGRES_DB        | socialhub                | DB name                  |
| DATABASE_URL       | (auto from above)        | Async connection string  |
| SYNC_DATABASE_URL  | (auto from above)        | Sync connection (Alembic)|
| VITE_API_URL       | http://localhost:8000    | Backend URL for frontend |
| APP_BASE_URL       | http://localhost:5173    | Frontend callback target |
| API_BASE_URL       | http://localhost:8000    | Public backend base URL  |
| TOKEN_ENCRYPTION_KEY | (required for OAuth)   | Encrypt stored tokens    |
| REDDIT_CLIENT_ID   | (required for Reddit)    | Reddit app client id     |
| REDDIT_CLIENT_SECRET | (required for Reddit)  | Reddit app client secret |
| REDDIT_REDIRECT_URI | http://localhost:8000/api/accounts/reddit/callback | Reddit OAuth callback URI |
| FACEBOOK_APP_ID    | (required for Facebook)  | Meta app id              |
| FACEBOOK_APP_SECRET | (required for Facebook) | Meta app secret          |
| FACEBOOK_REDIRECT_URI | http://localhost:8000/api/accounts/facebook/callback | Facebook OAuth callback URI |
| FACEBOOK_API_VERSION | v22.0                  | Graph API version        |
| LINKEDIN_CLIENT_ID  | (required for LinkedIn) | LinkedIn client id       |
| LINKEDIN_CLIENT_SECRET | (required for LinkedIn) | LinkedIn client secret |
| LINKEDIN_REDIRECT_URI | http://localhost:8000/api/accounts/linkedin/callback | LinkedIn OAuth callback URI |
| LINKEDIN_API_VERSION | 202503                | LinkedIn API version header |

For Reddit OAuth, make sure the Reddit app uses the exact same redirect URI as `REDDIT_REDIRECT_URI`. For Facebook Pages, use the exact same URI as `FACEBOOK_REDIRECT_URI` in your Meta app settings. For LinkedIn, use the exact same URI as `LINKEDIN_REDIRECT_URI` and enable both the Share on LinkedIn and Sign In with LinkedIn using OpenID Connect products. If you are using Docker Compose, these values must be present in your root `.env` file so they are passed into the `backend` container.
