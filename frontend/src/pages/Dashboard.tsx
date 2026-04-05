import { useStats } from '../hooks/usePosts'
import { PlatformBadge, StatusBadge } from '../components/ui/Badges'
import { PLATFORM_CONFIG, STATUS_CONFIG } from '../types/config'
import type { Platform, PostStatus } from '../types'
import { format, formatDistanceToNow } from 'date-fns'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, CalendarClock, Layers3, Send } from 'lucide-react'
import styles from './Dashboard.module.css'

export default function Dashboard() {
  const { data: stats, isLoading } = useStats()
  const navigate = useNavigate()

  if (isLoading) return <DashboardSkeleton />

  const total = stats?.total_posts ?? 0

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerCopy}>
          <div className={styles.kicker}>Overview</div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.subtitle}>A clear snapshot of what is drafted, queued, published, and ready for the next campaign.</p>
        </div>
        <button className={styles.headerAction} onClick={() => navigate('/socialhub/posts/new')}>
          <Send size={15} />
          Create post
        </button>
      </header>

      <section className={styles.heroCard}>
        <div className={styles.heroCopy}>
          <div className={styles.heroLabel}>Total Posts</div>
          <div className={styles.heroNumber}>{total}</div>
          <div className={styles.heroSub}>Managed across every connected publishing channel</div>
        </div>
        <div className={styles.heroStats}>
          <div className={styles.heroStat}>
            <Layers3 size={16} />
            <div>
              <div className={styles.heroStatValue}>{stats?.by_platform.length ?? 0}</div>
              <div className={styles.heroStatLabel}>Active platforms</div>
            </div>
          </div>
          <div className={styles.heroStat}>
            <CalendarClock size={16} />
            <div>
              <div className={styles.heroStatValue}>{stats?.by_status.find(item => item.status === 'scheduled')?.count ?? 0}</div>
              <div className={styles.heroStatLabel}>Scheduled items</div>
            </div>
          </div>
        </div>
        <div className={styles.heroGlow} />
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.sectionEyebrow}>Workflow</div>
            <h2 className={styles.sectionTitle}>By Status</h2>
          </div>
        </div>
        <div className={styles.statusGrid}>
          {stats?.by_status.map(({ status, count }) => {
            const cfg = STATUS_CONFIG[status as PostStatus]
            if (!cfg) return null
            return (
              <div
                key={status}
                className={styles.statCard}
                style={{ borderColor: cfg.border, cursor: 'pointer' }}
                onClick={() => navigate(`/socialhub/posts?status=${status}`)}
              >
                <div className={styles.statCountRow}>
                  <div className={styles.statCount} style={{ color: cfg.color }}>{count}</div>
                  <ArrowRight size={14} className={styles.statArrow} />
                </div>
                <StatusBadge status={status as PostStatus} size="sm" />
                <div className={styles.statHint}>View all {cfg.label.toLowerCase()} posts</div>
              </div>
            )
          })}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.sectionEyebrow}>Distribution</div>
            <h2 className={styles.sectionTitle}>By Platform</h2>
          </div>
        </div>
        <div className={styles.platformGrid}>
          {stats?.by_platform.map(({ platform, count }) => {
            const cfg = PLATFORM_CONFIG[platform as Platform]
            if (!cfg) return null
            return (
              <div
                key={platform}
                className={styles.platformCard}
                style={{ borderColor: cfg.border, cursor: 'pointer' }}
                onClick={() => navigate(`/socialhub/posts?platform=${platform}`)}
              >
                <div className={styles.platformIcon} style={{ color: cfg.color }}>{cfg.icon}</div>
                <div className={styles.platformInfo}>
                  <div className={styles.platformName}>{cfg.label}</div>
                  <div className={styles.platformCount}>{count} post{count !== 1 ? 's' : ''}</div>
                </div>
                <div className={styles.platformShare}>
                  {total ? `${Math.round((count / total) * 100)}%` : '0%'}
                </div>
                <div className={styles.platformBar}>
                  <div
                    className={styles.platformBarFill}
                    style={{
                      width: total ? `${Math.round((count / total) * 100)}%` : '0%',
                      background: cfg.color,
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {(stats?.recent_posts?.length ?? 0) > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <div className={styles.sectionEyebrow}>Activity</div>
              <h2 className={styles.sectionTitle}>Recent Posts</h2>
            </div>
            <button className={styles.inlineAction} onClick={() => navigate('/socialhub/posts')}>
              View all
            </button>
          </div>
          <div className={styles.recentList}>
            {stats!.recent_posts.map(post => (
              <div
                key={post.id}
                className={styles.recentItem}
                onClick={() => navigate(`/socialhub/posts/${post.id}`)}
              >
                <div className={styles.recentLeft}>
                  <PlatformBadge platform={post.platform} customName={post.custom_platform} size="sm" />
                  <span className={styles.recentTitle}>{post.title}</span>
                </div>
                <div className={styles.recentRight}>
                  <StatusBadge status={post.status} size="sm" />
                  <span className={styles.recentTime}>
                    {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                  </span>
                </div>
                <div className={styles.recentDate}>
                  {format(new Date(post.created_at), 'MMM d')}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className={styles.page}>
      <div className={styles.heroCard} style={{ minHeight: 220 }}>
        <div className="skeleton" style={{ height: 72, width: 160 }} />
      </div>
      <div className={styles.statusGrid}>
        {[1,2,3,4].map(i => (
          <div key={i} className={styles.statCard} style={{ height: 120 }}>
            <div className="skeleton" style={{ height: 40, width: 60, marginBottom: 8 }} />
            <div className="skeleton" style={{ height: 20, width: 80 }} />
          </div>
        ))}
      </div>
    </div>
  )
}
