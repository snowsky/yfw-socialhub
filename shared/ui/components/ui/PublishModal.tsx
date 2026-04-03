import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Send, ShieldCheck } from 'lucide-react'
import Button from './Button'
import type { ConnectedAccount, Post } from '../../types'
import styles from './PublishModal.module.css'

interface PublishModalProps {
  open: boolean
  post: Post
  accounts: ConnectedAccount[]
  loading?: boolean
  onCancel: () => void
  onConfirm: (accountId: number) => void
}

export default function PublishModal({
  open,
  post,
  accounts,
  loading,
  onCancel,
  onConfirm,
}: PublishModalProps) {
  const matchingAccounts = useMemo(
    () => accounts.filter(account => account.platform === post.platform),
    [accounts, post.platform],
  )
  const [selectedId, setSelectedId] = useState<number | null>(null)

  useEffect(() => {
    if (matchingAccounts.length > 0) {
      setSelectedId(matchingAccounts[0].id)
    } else {
      setSelectedId(null)
    }
  }, [matchingAccounts, open])

  if (!open) return null

  return (
    <div className={styles.overlay} onClick={loading ? undefined : onCancel} role="presentation">
      <div className={styles.modal} onClick={event => event.stopPropagation()} role="dialog" aria-modal="true">
        <div className={styles.eyebrow}>Confirm publish</div>
        <h2 className={styles.title}>Publish to {post.platform}</h2>
        <p className={styles.description}>Choose a connected account, review the content, and confirm before SocialHub sends the post to the platform.</p>

        <div className={styles.section}>
          <div className={styles.sectionLabel}>Connected account</div>
          {!matchingAccounts.length ? (
            <div className={styles.emptyAccount}>
              <ShieldCheck size={16} />
              <div>
                <div>No connected {post.platform} account found.</div>
                <Link to="/accounts" className={styles.accountsLink} onClick={onCancel}>
                  Open Connected Accounts
                </Link>
              </div>
            </div>
          ) : (
            <div className={styles.accountList}>
              {matchingAccounts.map(account => (
                <label key={account.id} className={styles.accountOption}>
                  <input
                    type="radio"
                    name="connected-account"
                    checked={selectedId === account.id}
                    onChange={() => setSelectedId(account.id)}
                  />
                  <span>{account.account_label}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className={styles.section}>
          <div className={styles.sectionLabel}>Post preview</div>
          <div className={styles.previewCard}>
            <div className={styles.previewTitle}>{post.title}</div>
            <div className={styles.previewBody}>{post.content}</div>
          </div>
        </div>

        <div className={styles.actions}>
          <Button variant="ghost" onClick={onCancel} disabled={loading}>Cancel</Button>
          <Button
            onClick={() => selectedId && onConfirm(selectedId)}
            disabled={!selectedId || loading}
            loading={loading}
          >
            <Send size={14} /> Publish now
          </Button>
        </div>
      </div>
    </div>
  )
}
