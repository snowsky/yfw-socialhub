import type { Platform, PostStatus } from '../../types'
import { PLATFORM_CONFIG, STATUS_CONFIG } from '../../types/config'

interface PlatformBadgeProps {
  platform: Platform
  customName?: string | null
  size?: 'sm' | 'md'
}

export function PlatformBadge({ platform, customName, size = 'md' }: PlatformBadgeProps) {
  const cfg = PLATFORM_CONFIG[platform]
  const label = platform === 'custom' && customName ? customName : cfg.label
  const fontSize = size === 'sm' ? '11px' : '12px'
  const padding = size === 'sm' ? '2px 8px' : '3px 10px'

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '5px',
      padding,
      borderRadius: '999px',
      background: cfg.bg,
      border: `1px solid ${cfg.border}`,
      color: cfg.color,
      fontSize,
      fontWeight: 600,
      fontFamily: 'var(--font-mono)',
      letterSpacing: '0.02em',
      whiteSpace: 'nowrap',
    }}>
      <span style={{ fontSize: size === 'sm' ? '10px' : '11px' }}>{cfg.icon}</span>
      {label}
    </span>
  )
}

interface StatusBadgeProps {
  status: PostStatus
  size?: 'sm' | 'md'
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status]
  const fontSize = size === 'sm' ? '11px' : '12px'
  const padding = size === 'sm' ? '2px 8px' : '3px 10px'

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '5px',
      padding,
      borderRadius: '999px',
      background: cfg.bg,
      border: `1px solid ${cfg.border}`,
      color: cfg.color,
      fontSize,
      fontWeight: 600,
      fontFamily: 'var(--font-mono)',
      letterSpacing: '0.02em',
      whiteSpace: 'nowrap',
    }}>
      <span style={{
        width: '5px', height: '5px', borderRadius: '50%',
        background: cfg.color, display: 'inline-block', flexShrink: 0,
      }} />
      {cfg.label}
    </span>
  )
}

interface TagProps {
  tag: string
}

export function Tag({ tag }: TagProps) {
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: '999px',
      background: 'rgba(255,255,255,0.06)',
      border: '1px solid var(--border-strong)',
      color: 'var(--text-secondary)',
      fontSize: '11px',
      fontFamily: 'var(--font-mono)',
    }}>
      #{tag}
    </span>
  )
}
