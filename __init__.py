"""
YourFinanceWORKS plugin package root for SocialHub.

When installed as a plugin (repo cloned into api/plugins/socialhub/),
adding this directory to sys.path makes both `plugin` and `shared`
importable as top-level packages in plugin mode.
"""
from .plugin.api import register_plugin

__all__ = ["register_plugin"]
