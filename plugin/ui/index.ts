import React from "react";
import type { PluginRouteConfig, PluginNavItem } from "@/types/plugin-routes";

export const pluginMetadata = {
  name: "socialhub",
  displayName: "Social Hub",
  version: "1.0.0",
  licenseTier: "agpl",
  description: "Cross-platform social media management",
};

// Lazy-load from shared pages
const Dashboard = React.lazy(() => import("../../shared/ui/pages/Dashboard"));
const PostList = React.lazy(() => import("../../shared/ui/pages/PostList"));
const CreatePost = React.lazy(() => import("../../shared/ui/pages/CreatePost"));
const EditPost = React.lazy(() => import("../../shared/ui/pages/EditPost"));
const PostDetail = React.lazy(() => import("../../shared/ui/pages/PostDetail"));
const ConnectedAccounts = React.lazy(() => import("../../shared/ui/pages/ConnectedAccounts"));

export const pluginRoutes: PluginRouteConfig[] = [
  {
    path: "/socialhub",
    component: Dashboard,
    pluginId: "socialhub",
    pluginName: "Social Hub",
    label: "Dashboard",
  },
  {
    path: "/socialhub/posts",
    component: PostList,
    pluginId: "socialhub",
    pluginName: "Social Hub",
    label: "Posts",
  },
  {
    path: "/socialhub/posts/new",
    component: CreatePost,
    pluginId: "socialhub",
    pluginName: "Social Hub",
    label: "Create Post",
  },
  {
    path: "/socialhub/posts/:id/edit",
    component: EditPost,
    pluginId: "socialhub",
    pluginName: "Social Hub",
    label: "Edit Post",
  },
  {
    path: "/socialhub/posts/:id",
    component: PostDetail,
    pluginId: "socialhub",
    pluginName: "Social Hub",
    label: "Post Detail",
  },
  {
    path: "/socialhub/accounts",
    component: ConnectedAccounts,
    pluginId: "socialhub",
    pluginName: "Social Hub",
    label: "Accounts",
  },
];

export const navItems: PluginNavItem[] = [
  {
    id: "socialhub",
    path: "/socialhub",
    label: "Social Hub",
    icon: "Share2", // any available icon key
    priority: 40,
  },
];

export const pluginFeatures: string[] = ["post_scheduling", "multi_platform_publishing"];
