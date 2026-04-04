# SocialHub — Social Media Post Manager

A full-stack application to manage posts across Reddit, LinkedIn, Hacker News, Lobsters, Dev.to, Twitter/X, Instagram, Facebook, TikTok, and custom platforms.

# SocialHub — YourFinanceWORKS Plugin

A cross-platform social media management plugin for YourFinanceWORKS, capable of running as a standalone application or integrated into the YFW host.

## Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Frontend | React 18 + TypeScript (Shared UI)       |
| Backend  | FastAPI + SQLAlchemy (Shared API)       |
| Plugin   | YFW Plugin System                       |
| Infra    | Docker (Standalone Mode Only)           |

## Project Structure

```
socialhub/
├── plugin.json          # Plugin metadata & database tables
├── requirements.txt     # Consolidated backend dependencies
├── package.json         # Consolidated frontend dependencies
├── shared/              # Core logic shared between plugin & standalone
│   ├── api/             # Models, Schemas, CRUD, Routers
│   └── ui/              # Components, Pages, Hooks, API client
├── plugin/              # YFW Plugin registration logic
│   ├── api/             # register_plugin(app)
│   └── ui/              # pluginRoutes, navItems
└── standalone/          # Independent development mode
    ├── api/             # FastAPI main entry + Dockerfile
    └── ui/              # Vite config + index.html + Dockerfile
```

## Plugin Mode (Integration)

When installed in YourFinanceWORKS:
1. Clone this repo into `api/plugins/socialhub/`.
2. The YFW host app discovers `plugin.json` and imports `plugin/api/__init__.py`.
3. Frontend routes are automatically merged from `plugin/ui/index.ts`.

## Standalone Mode (Development)

### Backend
```bash
# From root
pip install -r requirements.txt
uvicorn standalone.api.main:app --reload --port 8000
```

### Frontend
```bash
# From root
npm install
npm run dev
```

## Environment Variables

| Variable           | Default                  | Description              |
|--------------------|--------------------------|--------------------------|
| DATABASE_URL       | (required)               | Async connection string  |
| TOKEN_ENCRYPTION_KEY | (required)             | Encrypt stored tokens    |
| REDDIT_CLIENT_ID   | (optional)               | Reddit app client id     |
| LINKEDIN_CLIENT_ID | (optional)               | LinkedIn client id       |

See `.env.example` for a full list of OAuth variables.

## Standalone URL

Once the Docker environment is running, access the standalone SocialHub interface at:
[http://localhost:3001/socialhub](http://localhost:3001/socialhub)
