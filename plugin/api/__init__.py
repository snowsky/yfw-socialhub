"""
YourFinanceWORKS plugin entry point for SocialHub.

When installed (cloned into api/plugins/socialhub/), the YFW plugin loader
discovers plugin.json then calls register_plugin(app) to mount routes.
"""
from ...shared.api.routers.posts import posts_router
from ...shared.api.routers.accounts import accounts_router
from ...shared.api.database import create_tables

PLUGIN_PREFIX = "/api/v1/socialhub"


def register_plugin(app, mcp_registry=None, feature_gate=None):
    """Called by YourFinanceWORKS plugin loader at startup."""
    app.include_router(posts_router, prefix=PLUGIN_PREFIX)
    app.include_router(accounts_router, prefix=PLUGIN_PREFIX)

    # Initialize tables (e.g. SQLite or shared PG instance)
    try:
        create_tables()
    except Exception as e:
        # Don't let table creation crash the entire host startup if something is wrong
        import logging
        logging.error(f"Failed to create socialhub tables: {e}")
    
    return {
        "name": "socialhub",
        "version": "1.0.0",
        "routes": [f"{PLUGIN_PREFIX}"],
    }
