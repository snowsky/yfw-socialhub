import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Edit3, Trash2, ExternalLink, Calendar, Clock, StickyNote, Type, Archive, RotateCcw, Send } from 'lucide-react'
import { usePost, useDeletePost, useUpdateAnyPost } from '../hooks/usePosts'
import { useAccounts } from '../hooks/useAccounts'
import { usePublishPost, usePublications } from '../hooks/usePublish'
import { PlatformBadge, StatusBadge, Tag } from '../components/ui/Badges'
import Button from '../components/ui/Button'
import ConfirmModal from '../components/ui/ConfirmModal'
import PublishModal from '../components/ui/PublishModal'
import { format } from 'date-fns'
import styles from './PostDetail.module.css'

export default function PostDetail() {
  const [archiveModalOpen, setArchiveModalOpen] = useState(false)
  const [publishModalOpen, setPublishModalOpen] = useState(false)
  const { id } = useParams<{ id: string }>()
  const postId = Number(id)
  const navigate = useNavigate()
  const { data: post, isLoading } = usePost(postId)
  const { data: accounts = [] } = useAccounts()
  const { data: publications = [] } = usePublications(postId)
  const deleteMutation = useDeletePost()
  const updateMutation = useUpdateAnyPost()
  const publishMutation = usePublishPost(postId)

  const matchingAccounts = useMemo(
    () => accounts.filter(account => account.platform === post?.platform),
    [accounts, post?.platform],
  )
  const latestPublication = publications[0]

  const handleDelete = async () => {
    if (!post) return
    if (!confirm(`Delete "${post.title}"?`)) return
    await deleteMutation.mutateAsync(post.id)
    navigate('/socialhub/posts')
  }

  const handleArchiveToggle = async () => {
    if (!post) return

    const nextStatus = post.status === 'archived' ? 'draft' : 'archived'

    await updateMutation.mutateAsync({
      id: post.id,
      post: { status: nextStatus },
    })

    setArchiveModalOpen(false)

    if (nextStatus === 'archived') {
      navigate('/socialhub/posts?status=archived')
      return
    }

    navigate('/socialhub/posts')
  }

  const handlePublish = async (accountId: number) => {
    await publishMutation.mutateAsync(accountId)
    setPublishModalOpen(false)
  }

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className="skeleton" style={{ height: 32, width: 300, marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 200 }} />
      </div>
    )
  }

  if (!post) {
    return (
      <div className={styles.page}>
        <div className={styles.notFound}>Post not found</div>
        <Button variant="ghost" onClick={() => navigate('/socialhub/posts')}>
          <ArrowLeft size={14} /> Back to Posts
        </Button>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Button variant="ghost" size="sm" onClick={() => navigate('/socialhub/posts')}>
          <ArrowLeft size={14} /> Back
        </Button>
        <div className={styles.headerActions}>
          <Button variant="outline" size="sm" onClick={() => setPublishModalOpen(true)} loading={publishMutation.isPending}>
            <Send size={13} /> Publish
          </Button>
          <Button variant="outline" size="sm" onClick={() => setArchiveModalOpen(true)} loading={updateMutation.isPending}>
            {post.status === 'archived' ? <RotateCcw size={13} /> : <Archive size={13} />}
            {post.status === 'archived' ? 'Restore' : 'Archive'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate(`/socialhub/posts/${post.id}/edit`)}>
            <Edit3 size={13} /> Edit
          </Button>
          <Button variant="danger" size="sm" onClick={handleDelete} loading={deleteMutation.isPending}>
            <Trash2 size={13} /> Delete
          </Button>
        </div>
      </header>

      <div className={styles.card}>
        <section className={styles.intro}>
          <div className={styles.badges}>
            <PlatformBadge platform={post.platform} customName={post.custom_platform} />
            <StatusBadge status={post.status} />
          </div>

          <h1 className={styles.title}>{post.title}</h1>

          {post.url && (
            <a href={post.url} target="_blank" rel="noopener noreferrer" className={styles.url}>
              <ExternalLink size={13} />
              Open live link
            </a>
          )}

          <div className={styles.publishSummary}>
            <div className={styles.sectionLabel}>Publishing</div>
            <div className={styles.publishSummaryText}>
              {matchingAccounts.length
                ? `${matchingAccounts.length} connected ${post.platform} account${matchingAccounts.length === 1 ? '' : 's'} available.`
                : `No connected ${post.platform} account yet.`}
            </div>
            {latestPublication && (
              <div className={styles.publishSummaryText}>
                Latest status: <strong>{latestPublication.status}</strong>
                {latestPublication.remote_url ? (
                  <a href={latestPublication.remote_url} target="_blank" rel="noopener noreferrer" className={styles.publishLink}>
                    View remote post
                  </a>
                ) : null}
              </div>
            )}
          </div>
        </section>

        <section className={styles.contentSection}>
          <div className={styles.sectionLabel}>
            <Type size={14} />
            Content
          </div>
          <div className={styles.content}>
            {post.content.split('\n').map((line, i) => (
              <p key={i}>{line || <br />}</p>
            ))}
          </div>
        </section>

        {post.tags.length > 0 && (
          <section className={styles.tagsSection}>
            <div className={styles.sectionLabel}>Tags</div>
            <div className={styles.tags}>
              {post.tags.map(t => <Tag key={t} tag={t} />)}
            </div>
          </section>
        )}

        {post.notes && (
          <section className={styles.notes}>
            <div className={styles.sectionLabel}>
              <StickyNote size={14} />
              Notes
            </div>
            <div className={styles.notesContent}>{post.notes}</div>
          </section>
        )}

        <section className={styles.meta}>
          <div className={styles.metaItem}>
            <Clock size={12} />
            Created {format(new Date(post.created_at), 'MMM d, yyyy · HH:mm')}
          </div>
          <div className={styles.metaItem}>
            <Clock size={12} />
            Updated {format(new Date(post.updated_at), 'MMM d, yyyy · HH:mm')}
          </div>
          {post.scheduled_at && (
            <div className={styles.metaItem}>
              <Calendar size={12} />
              Scheduled {format(new Date(post.scheduled_at), 'MMM d, yyyy · HH:mm')}
            </div>
          )}
          {post.published_at && (
            <div className={styles.metaItem}>
              <Calendar size={12} />
              Published {format(new Date(post.published_at), 'MMM d, yyyy · HH:mm')}
            </div>
          )}
        </section>
      </div>

      <ConfirmModal
        open={archiveModalOpen}
        title={post.status === 'archived' ? 'Restore post?' : 'Archive post?'}
        description={
          post.status === 'archived'
            ? `“${post.title}” will be restored to the active post list as a draft.`
            : `“${post.title}” will move to the archive and stay available from the archive view.`
        }
        confirmLabel={post.status === 'archived' ? 'Restore' : 'Archive'}
        loading={updateMutation.isPending}
        onCancel={() => setArchiveModalOpen(false)}
        onConfirm={handleArchiveToggle}
      />

      <PublishModal
        open={publishModalOpen}
        post={post}
        accounts={accounts}
        loading={publishMutation.isPending}
        onCancel={() => setPublishModalOpen(false)}
        onConfirm={handlePublish}
      />
    </div>
  )
}
