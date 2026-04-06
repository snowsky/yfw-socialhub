import { useEffect, useState, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Link2, ShieldCheck, Trash2 } from 'lucide-react'
import Button from '../components/ui/Button'
import ConfirmModal from '../components/ui/ConfirmModal'
import { useAccounts, useDeleteAccount } from '../hooks/useAccounts'
import { accountsApi } from '../api/accounts'
import { recordPublicUsage } from '../lib/publicUsage'
import type { ConnectedAccount } from '../types'
import styles from './ConnectedAccounts.module.css'

const CONNECTORS = [
  {
    key: 'reddit',
    title: 'Reddit OAuth',
    body: 'Connect a Reddit account to confirm and publish text posts directly from SocialHub.',
  },
  {
    key: 'facebook',
    title: 'Facebook Pages',
    body: 'Connect Facebook and SocialHub will use the first Page you can publish to. We can add a Page picker next if you manage more than one.',
  },
  {
    key: 'linkedin',
    title: 'LinkedIn Member Posts',
    body: 'Connect LinkedIn to publish as the authenticated member after confirmation. This requires both Share on LinkedIn and OpenID Connect products in your LinkedIn app.',
  },
] as const

type BannerState = {
  tone: 'success' | 'error'
  message: string
} | null

type OAuthMessage = {
  source?: string
  connected?: string | null
  error?: string | null
}

export default function ConnectedAccounts() {
  const [searchParams] = useSearchParams()
  const [pendingDelete, setPendingDelete] = useState<ConnectedAccount | null>(null)
  const [banner, setBanner] = useState<BannerState>(null)
  const popupRef = useRef<Window | null>(null)
  const { data: accounts, isLoading, refetch } = useAccounts()
  const deleteMutation = useDeleteAccount()

  useEffect(() => {
    const connected = searchParams.get('connected')
    const error = searchParams.get('error')
    if (connected) {
      setBanner({ tone: 'success', message: `${connected} connected successfully.` })
      return
    }
    if (error) {
      setBanner({ tone: 'error', message: `Connection failed: ${error}` })
      return
    }
    setBanner(null)
  }, [searchParams])

  useEffect(() => {
    const handleMessage = (event: MessageEvent<OAuthMessage>) => {
      if (popupRef.current && event.source !== popupRef.current) return
      if (event.data?.source !== 'socialhub-oauth') return

      if (event.data.connected) {
        setBanner({ tone: 'success', message: `${event.data.connected} connected successfully.` })
        refetch()
      } else if (event.data.error) {
        setBanner({ tone: 'error', message: `Connection failed: ${event.data.error}` })
      }

      if (popupRef.current && !popupRef.current.closed) {
        popupRef.current.close()
      }
      popupRef.current = null
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [refetch])

  const handleRemove = async () => {
    if (!pendingDelete) return
    await deleteMutation.mutateAsync(pendingDelete.id)
    setPendingDelete(null)
  }

  const openConnectPopup = (platform: string) => {
    const popup = window.open(
      accountsApi.connectUrl(platform, true),
      `socialhub-${platform}-oauth`,
      'popup=yes,width=640,height=760,resizable=yes,scrollbars=yes',
    )

    if (!popup) {
      setBanner({ tone: 'error', message: 'Connection popup was blocked. Please allow popups and try again.' })
      return
    }

    recordPublicUsage(`CONNECT ${platform}`)
    popupRef.current = popup
    popup.focus()
  }

  const connectorButtonLabel = (key: string) =>
    key === 'facebook' ? 'Facebook' : key === 'linkedin' ? 'LinkedIn' : 'Reddit'

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerCopy}>
          <div className={styles.kicker}>Settings</div>
          <h1 className={styles.title}>Connected Accounts</h1>
          <p className={styles.subtitle}>Connect supported platforms so users can explicitly confirm and publish posts from SocialHub.</p>
        </div>
      </header>

      {banner && (
        <div className={`${styles.banner} ${banner.tone === 'success' ? styles.bannerSuccess : styles.bannerError}`}>
          {banner.tone === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{banner.message}</span>
        </div>
      )}

      <section className={styles.heroCard}>
        <div>
          <div className={styles.heroEyebrow}>Available now</div>
          <h2 className={styles.heroTitle}>Publishing connectors</h2>
          <p className={styles.heroText}>Start with live OAuth connectors now. Each connected account opens in a separate login window so the app stays in place while users authorize access.</p>
        </div>
      </section>

      <section className={styles.connectorGrid}>
        {CONNECTORS.map(connector => (
          <article key={connector.key} className={styles.connectorCard}>
            <div>
              <div className={styles.heroEyebrow}>Connector</div>
              <h2 className={styles.connectorTitle}>{connector.title}</h2>
              <p className={styles.connectorText}>{connector.body}</p>
            </div>
            <Button onClick={() => openConnectPopup(connector.key)}>
              <Link2 size={15} /> Connect {connectorButtonLabel(connector.key)}
            </Button>
          </article>
        ))}
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.sectionEyebrow}>Active</div>
            <h2 className={styles.sectionTitle}>Connected accounts</h2>
          </div>
          <div className={styles.sectionMeta}>{accounts?.length ?? 0} connected</div>
        </div>

        {isLoading ? (
          <div className={styles.loadingGrid}>
            {[1, 2].map(item => (
              <div key={item} className="skeleton" style={{ height: 140, borderRadius: 'var(--radius-lg)' }} />
            ))}
          </div>
        ) : !accounts?.length ? (
          <div className={styles.emptyState}>
            <ShieldCheck size={22} />
            <div className={styles.emptyTitle}>No accounts connected yet</div>
            <div className={styles.emptyText}>Connect a platform to enable confirmed publishing from within the app.</div>
          </div>
        ) : (
          <div className={styles.accountGrid}>
            {accounts.map(account => (
              <article key={account.id} className={styles.accountCard}>
                <div className={styles.accountTop}>
                  <div>
                    <div className={styles.accountPlatform}>{account.platform}</div>
                    <div className={styles.accountLabel}>{account.account_label}</div>
                  </div>
                  <div className={styles.accountBadge}>Connected</div>
                </div>
                <div className={styles.accountMeta}>
                  <span>Scopes: {account.scopes.length ? account.scopes.join(', ') : 'Not reported'}</span>
                  <span>{account.token_expires_at ? `Expires ${new Date(account.token_expires_at).toLocaleString()}` : 'No expiry provided'}</span>
                  {!!account.metadata_json.facebook_page_id && (
                    <span>Page ID: {String(account.metadata_json.facebook_page_id)}</span>
                  )}
                </div>
                <div className={styles.actions}>
                  <Button variant="outline" onClick={() => openConnectPopup(account.platform)}>
                    Reconnect
                  </Button>
                  <Button variant="danger" onClick={() => setPendingDelete(account)}>
                    <Trash2 size={14} /> Remove
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <ConfirmModal
        open={!!pendingDelete}
        title="Remove connected account?"
        description={pendingDelete ? `This will disconnect ${pendingDelete.account_label} from ${pendingDelete.platform}. You can reconnect it later.` : ''}
        confirmLabel="Remove"
        tone="danger"
        loading={deleteMutation.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleRemove}
      />
    </div>
  )
}
