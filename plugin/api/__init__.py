"""
YourFinanceWORKS plugin entry point for SocialHub.

When installed (cloned into api/plugins/socialhub/), the YFW plugin loader
discovers plugin.json then calls register_plugin(app) to mount routes.
"""
from ...shared.api.routers.posts import posts_router
from ...shared.api.routers.accounts import accounts_router

PLUGIN_PREFIX = "/api/v1/socialhub"


def register_plugin(app, mcp_registry=None, feature_gate=None):
    """Called by YourFinanceWORKS plugin loader at startup."""
    app.include_router(posts_router, prefix=PLUGIN_PREFIX)
    app.include_router(accounts_router, prefix=PLUGIN_PREFIX)
    
    return {
        "name": "socialhub",
        "version": "1.0.0",
        "routes": [f"{PLUGIN_PREFIX}"],
    }
