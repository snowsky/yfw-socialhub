import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useCreatePost } from '../hooks/usePosts'
import PostForm from '../components/ui/PostForm'
import Button from '../components/ui/Button'
import type { PostCreate } from '../types'
import styles from './PostEditor.module.css'

export default function CreatePost() {
  const navigate = useNavigate()
  const createMutation = useCreatePost()

  const handleSubmit = async (data: PostCreate) => {
    const post = await createMutation.mutateAsync(data)
    navigate(`/socialhub/posts/${post.id}`)
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Button variant="ghost" size="sm" onClick={() => navigate('/socialhub/posts')}>
          <ArrowLeft size={14} /> Back
        </Button>
        <div>
          <h1 className={styles.title}>New Post</h1>
          <p className={styles.subtitle}>Create a new post for any platform</p>
        </div>
      </header>

      <div className={styles.card}>
        <PostForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/socialhub/posts')}
          loading={createMutation.isPending}
        />
      </div>
    </div>
  )
}
