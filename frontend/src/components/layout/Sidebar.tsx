import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, FileText, PlusCircle, Archive, ShieldCheck } from 'lucide-react'
import styles from './Sidebar.module.css'

const NAV = [
  { to: '/socialhub', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/socialhub/posts', icon: FileText, label: 'All Posts' },
  { to: '/socialhub/posts/new', icon: PlusCircle, label: 'New Post' },
  { to: '/socialhub/posts?status=archived', icon: Archive, label: 'Archive' },
  { to: '/socialhub/accounts', icon: ShieldCheck, label: 'Connected Accounts' },
]

export default function Sidebar() {
  const location = useLocation()
  const isArchive = location.pathname === '/socialhub/posts' && new URLSearchParams(location.search).get('status') === 'archived'

  return (
    <aside className={styles.sidebar}>
      <div className={styles.topSection}>
        <div className={styles.logo}>
          <span className={styles.logoMark}>S</span>
          <div>
            <span className={styles.logoText}>SocialHub</span>
            <span className={styles.logoSub}>Publishing workspace</span>
          </div>
        </div>

        <div className={styles.workspaceCard}>
          <div className={styles.workspaceLabel}>Workspace</div>
          <div className={styles.workspaceTitle}>Content Operations</div>
          <div className={styles.workspaceMeta}>Plan, draft, review, and publish from one place.</div>
        </div>
      </div>

      <nav className={styles.nav}>
        <div className={styles.navLabel}>Navigation</div>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/socialhub' || to === '/socialhub/posts' || to === '/socialhub/accounts'}
            className={({ isActive }) => {
              const itemIsActive =
                to === '/socialhub/posts?status=archived'
                  ? isArchive
                  : to === '/socialhub/posts'
                    ? isActive && !isArchive
                    : isActive

              return `${styles.navItem} ${itemIsActive ? styles.active : ''}`
            }}
          >
            <span className={styles.navIcon}>
              <Icon size={16} strokeWidth={1.9} />
            </span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className={styles.footer}>
        <div className={styles.footerDot} />
        <span className={styles.footerText}>Ready for publishing</span>
      </div>
    </aside>
  )
}
