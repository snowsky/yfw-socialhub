import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Search, Plus, Trash2, Edit3, ExternalLink, Filter, Sparkles, Archive, RotateCcw } from 'lucide-react'
import { usePosts, useDeletePost, useUpdateAnyPost } from '../hooks/usePosts'
import { PlatformBadge, StatusBadge, Tag } from '../components/ui/Badges'
import Button from '../components/ui/Button'
import ConfirmModal from '../components/ui/ConfirmModal'
import type { Platform, PostStatus, PostFilters, PostUpdate } from '../types'
import { ALL_PLATFORMS, ALL_STATUSES, PLATFORM_CONFIG, STATUS_CONFIG } from '../types/config'
import { formatDistanceToNow } from 'date-fns'
import styles from './PostList.module.css'

export default function PostList() {
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    id: number
    title: string
    nextStatus: PostStatus
  } | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const [filters, setFilters] = useState<PostFilters>({
    platform: searchParams.get('platform') as Platform || undefined,
    status: searchParams.get('status') as PostStatus || undefined,
    search: searchParams.get('search') || undefined,
  })
  const [searchInput, setSearchInput] = useState(filters.search ?? '')

  const { data: posts, isLoading } = usePosts(filters)
  const deleteMutation = useDeletePost()
  const updateMutation = useUpdateAnyPost()

  useEffect(() => {
    const p: Record<string, string> = {}
    if (filters.platform) p.platform = filters.platform
    if (filters.status) p.status = filters.status
    if (filters.search) p.search = filters.search
    setSearchParams(p)
  }, [filters])

  const setFilter = (key: keyof PostFilters, val: string | undefined) => {
    setFilters(prev => ({ ...prev, [key]: val || undefined }))
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setFilter('search', searchInput || undefined)
  }

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return
    await deleteMutation.mutateAsync(id)
  }

  const handleStatusChange = async () => {
    if (!pendingStatusChange) return

    const payload: PostUpdate =
      pendingStatusChange.nextStatus === 'archived'
        ? { status: 'archived' }
        : { status: 'draft' }

    await updateMutation.mutateAsync({ id: pendingStatusChange.id, post: payload })
    setPendingStatusChange(null)
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerCopy}>
          <div className={styles.kicker}>Library</div>
          <h1 className={styles.title}>All Posts</h1>
          <p className={styles.subtitle}>Browse, filter, and maintain your content queue with a cleaner operational view.</p>
        </div>
        <Button onClick={() => navigate('/socialhub/posts/new')}>
          <Plus size={15} /> New Post
        </Button>
      </header>

      <div className={styles.filterCard}>
        <div className={styles.filterHeader}>
          <div className={styles.filterTitle}>
            <Filter size={15} />
            Filters
          </div>
          <div className={styles.filterMeta}>{posts?.length ?? 0} results</div>
        </div>

        <div className={styles.filterBar}>
        <form onSubmit={handleSearch} className={styles.searchForm}>
          <Search size={14} className={styles.searchIcon} />
          <input
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Search posts…"
            className={styles.searchInput}
          />
        </form>

        <div className={styles.filterGroup}>
          <select
            value={filters.platform ?? ''}
            onChange={e => setFilter('platform', e.target.value)}
            className={styles.filterSelect}
          >
            <option value="">All platforms</option>
            {ALL_PLATFORMS.map(p => (
              <option key={p} value={p}>{PLATFORM_CONFIG[p].icon} {PLATFORM_CONFIG[p].label}</option>
            ))}
          </select>

          <select
            value={filters.status ?? ''}
            onChange={e => setFilter('status', e.target.value)}
            className={styles.filterSelect}
          >
            <option value="">All statuses</option>
            {ALL_STATUSES.map(s => (
              <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
            ))}
          </select>

          {(filters.platform || filters.status || filters.search) && (
            <Button variant="ghost" size="sm" onClick={() => {
              setFilters({})
              setSearchInput('')
            }}>
              Clear
            </Button>
          )}
        </div>
        </div>
      </div>

      {isLoading ? (
        <div className={styles.skeletonList}>
          {[1,2,3,4,5].map(i => (
            <div key={i} className="skeleton" style={{ height: 68, borderRadius: 'var(--radius)' }} />
          ))}
        </div>
      ) : posts?.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}><Sparkles size={24} /></div>
          <div className={styles.emptyText}>No posts found</div>
          <div className={styles.emptySub}>Try adjusting your filters or create a new post</div>
          <Button onClick={() => navigate('/socialhub/posts/new')} style={{ marginTop: 16 }}>
            <Plus size={15} /> New Post
          </Button>
        </div>
      ) : (
        <div className={styles.list}>
          {posts?.map((post, i) => (
            <div
              key={post.id}
              className={styles.row}
              style={{ animationDelay: `${i * 0.03}s` }}
            >
              <div className={styles.rowMain}>
                <div className={styles.rowTop}>
                  <PlatformBadge platform={post.platform} customName={post.custom_platform} size="sm" />
                  <StatusBadge status={post.status} size="sm" />
                  <Link className={styles.rowTitle} to={'/socialhub/posts/' + post.id}>
                    {post.title || 'Untitled post'}
                  </Link>
                </div>
                <div className={styles.rowBottom}>
                  <span className={styles.rowMeta}>
                    {formatDistanceToNow(new Date(post.updated_at), { addSuffix: true })}
                  </span>
                  {post.tags.slice(0, 3).map(t => <Tag key={t} tag={t} />)}
                  {post.tags.length > 3 && (
                    <span className={styles.moreTags}>+{post.tags.length - 3}</span>
                  )}
                  {post.url && (
                    <a href={post.url} target="_blank" rel="noopener noreferrer"
                      aria-label={'Open published post: ' + (post.title || 'Untitled post')}
                      className={styles.urlLink}
                    >
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
              <div className={styles.rowActions}>
                <button
                  className={styles.iconBtn}
                  onClick={() => setPendingStatusChange({
                    id: post.id,
                    title: post.title,
                    nextStatus: post.status === 'archived' ? 'draft' : 'archived',
                  })}
                  title={post.status === 'archived' ? 'Restore' : 'Archive'}
                >
                  {post.status === 'archived' ? <RotateCcw size={14} /> : <Archive size={14} />}
                </button>
                <button className={styles.iconBtn} onClick={() => navigate(`/socialhub/posts/${post.id}/edit`)} title="Edit">
                  <Edit3 size={14} />
                </button>
                <button
                  className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                  onClick={() => handleDelete(post.id, post.title)}
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={!!pendingStatusChange}
        title={pendingStatusChange?.nextStatus === 'archived' ? 'Archive post?' : 'Restore post?'}
        description={
          pendingStatusChange
            ? pendingStatusChange.nextStatus === 'archived'
              ? `“${pendingStatusChange.title}” will move to the archive and stay available from the archive view.`
              : `“${pendingStatusChange.title}” will be restored to the active post list as a draft.`
            : ''
        }
        confirmLabel={pendingStatusChange?.nextStatus === 'archived' ? 'Archive' : 'Restore'}
        loading={updateMutation.isPending}
        onCancel={() => setPendingStatusChange(null)}
        onConfirm={handleStatusChange}
      />
    </div>
  )
}
