import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { usePost, useUpdatePost } from '../hooks/usePosts'
import PostForm from '../components/ui/PostForm'
import Button from '../components/ui/Button'
import type { PostCreate } from '../types'
import styles from './PostEditor.module.css'

export default function EditPost() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: post, isLoading } = usePost(Number(id))
  const updateMutation = useUpdatePost(Number(id))

  const handleSubmit = async (data: PostCreate) => {
    await updateMutation.mutateAsync(data)
    navigate(`/socialhub/posts/${id}`)
  }

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className="skeleton" style={{ height: 32, width: 200 }} />
        <div className="skeleton" style={{ height: 400, marginTop: 24 }} />
      </div>
    )
  }

  if (!post) {
    return (
      <div className={styles.page}>
        <p style={{ color: 'var(--text-secondary)' }}>Post not found.</p>
        <Button variant="ghost" onClick={() => navigate('/socialhub/posts')}>
          <ArrowLeft size={14} /> Back
        </Button>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Button variant="ghost" size="sm" onClick={() => navigate(`/socialhub/posts/${id}`)}>
          <ArrowLeft size={14} /> Back
        </Button>
        <div>
          <h1 className={styles.title}>Edit Post</h1>
          <p className={styles.subtitle}>Update your post details</p>
        </div>
      </header>

      <div className={styles.card}>
        <PostForm
          defaultValues={post}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/socialhub/posts/${id}`)}
          loading={updateMutation.isPending}
        />
      </div>
    </div>
  )
}
