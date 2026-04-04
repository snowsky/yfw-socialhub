import React from "react";

export interface PluginRouteConfig {
  path: string;
  component: React.ComponentType<any>;
  pluginId: string;
  pluginName: string;
  label: string;
  exact?: boolean;
}

export interface PluginNavItem {
  id: string;
  path: string;
  label: string;
  icon?: string;
  priority?: number;
}
