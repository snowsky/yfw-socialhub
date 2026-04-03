"""
YourFinanceWORKS plugin entry point for SocialHub.

When installed (cloned into api/plugins/socialhub/), the YFW plugin loader
discovers plugin.json then calls register_plugin(app) to mount routes.
"""
from shared.api.routers.posts import router as posts_router
from shared.api.routers.accounts import router as accounts_router

PLUGIN_PREFIX = "/api/v1/socialhub"


def register_plugin(app, mcp_registry=None, feature_gate=None):
    """Called by YourFinanceWORKS plugin loader at startup."""
    app.include_router(posts_router, prefix=f"{PLUGIN_PREFIX}/posts", tags=["socialhub"])
    app.include_router(accounts_router, prefix=f"{PLUGIN_PREFIX}/accounts", tags=["socialhub"])
    
    return {
        "name": "socialhub",
        "version": "1.0.0",
        "routes": [f"{PLUGIN_PREFIX}/posts", f"{PLUGIN_PREFIX}/accounts"],
    }
