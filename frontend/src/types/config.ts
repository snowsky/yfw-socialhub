import type { Platform, PostStatus } from '../types'

export const PLATFORM_CONFIG: Record<Platform, {
  label: string
  color: string
  bg: string
  border: string
  icon: string
}> = {
  reddit: {
    label: 'Reddit',
    color: '#FF4500',
    bg: 'rgba(255,69,0,0.12)',
    border: 'rgba(255,69,0,0.35)',
    icon: '🟠',
  },
  linkedin: {
    label: 'LinkedIn',
    color: '#0A66C2',
    bg: 'rgba(10,102,194,0.12)',
    border: 'rgba(10,102,194,0.35)',
    icon: '🔵',
  },
  hacker_news: {
    label: 'Hacker News',
    color: '#FF6600',
    bg: 'rgba(255,102,0,0.12)',
    border: 'rgba(255,102,0,0.35)',
    icon: '🟡',
  },
  lobsters: {
    label: 'Lobsters',
    color: '#AC130D',
    bg: 'rgba(172,19,13,0.12)',
    border: 'rgba(172,19,13,0.35)',
    icon: '🔴',
  },
  dev_to: {
    label: 'Dev.to',
    color: '#08090A',
    bg: 'rgba(200,200,200,0.12)',
    border: 'rgba(200,200,200,0.3)',
    icon: '⚫',
  },
  twitter_x: {
    label: 'Twitter / X',
    color: '#E7E9EA',
    bg: 'rgba(231,233,234,0.1)',
    border: 'rgba(231,233,234,0.25)',
    icon: '✖',
  },
  instagram: {
    label: 'Instagram',
    color: '#E1306C',
    bg: 'rgba(225,48,108,0.12)',
    border: 'rgba(225,48,108,0.35)',
    icon: '📸',
  },
  facebook: {
    label: 'Facebook',
    color: '#1877F2',
    bg: 'rgba(24,119,242,0.12)',
    border: 'rgba(24,119,242,0.35)',
    icon: '📘',
  },
  tiktok: {
    label: 'TikTok',
    color: '#69C9D0',
    bg: 'rgba(105,201,208,0.12)',
    border: 'rgba(105,201,208,0.35)',
    icon: '🎵',
  },
  custom: {
    label: 'Custom',
    color: '#A78BFA',
    bg: 'rgba(167,139,250,0.12)',
    border: 'rgba(167,139,250,0.35)',
    icon: '🌐',
  },
}

export const STATUS_CONFIG: Record<PostStatus, {
  label: string
  color: string
  bg: string
  border: string
}> = {
  draft: {
    label: 'Draft',
    color: '#94A3B8',
    bg: 'rgba(148,163,184,0.12)',
    border: 'rgba(148,163,184,0.3)',
  },
  scheduled: {
    label: 'Scheduled',
    color: '#FBBF24',
    bg: 'rgba(251,191,36,0.12)',
    border: 'rgba(251,191,36,0.35)',
  },
  published: {
    label: 'Published',
    color: '#34D399',
    bg: 'rgba(52,211,153,0.12)',
    border: 'rgba(52,211,153,0.35)',
  },
  archived: {
    label: 'Archived',
    color: '#6B7280',
    bg: 'rgba(107,114,128,0.1)',
    border: 'rgba(107,114,128,0.25)',
  },
}

export const ALL_PLATFORMS: Platform[] = [
  'reddit', 'linkedin', 'hacker_news', 'lobsters', 'dev_to',
  'twitter_x', 'instagram', 'facebook', 'tiktok', 'custom',
]

export const ALL_STATUSES: PostStatus[] = ['draft', 'scheduled', 'published', 'archived']
