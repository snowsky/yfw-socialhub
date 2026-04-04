import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState } from 'react'
import { CalendarDays, Globe, MessageSquareText, Tags, X } from 'lucide-react'
import type { Post, PostCreate } from '../../types'
import { ALL_PLATFORMS, ALL_STATUSES, PLATFORM_CONFIG, STATUS_CONFIG } from '../../types/config'
import Button from './Button'
import styles from './PostForm.module.css'

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(500),
  content: z.string().min(1, 'Content is required'),
  platform: z.enum(['reddit','linkedin','hacker_news','lobsters','dev_to','twitter_x','instagram','facebook','tiktok','custom']),
  custom_platform: z.string().max(100).optional(),
  status: z.enum(['draft','scheduled','published','archived']),
  url: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  notes: z.string().optional(),
  scheduled_at: z.string().optional(),
  published_at: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface PostFormProps {
  defaultValues?: Partial<Post>
  onSubmit: (data: PostCreate) => Promise<void>
  onCancel: () => void
  loading?: boolean
}

export default function PostForm({ defaultValues, onSubmit, onCancel, loading }: PostFormProps) {
  const [tags, setTags] = useState<string[]>(defaultValues?.tags ?? [])
  const [tagInput, setTagInput] = useState('')

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: defaultValues?.title ?? '',
      content: defaultValues?.content ?? '',
      platform: defaultValues?.platform ?? 'reddit',
      custom_platform: defaultValues?.custom_platform ?? '',
      status: defaultValues?.status ?? 'draft',
      url: defaultValues?.url ?? '',
      notes: defaultValues?.notes ?? '',
      scheduled_at: defaultValues?.scheduled_at ? defaultValues.scheduled_at.slice(0, 16) : '',
      published_at: defaultValues?.published_at ? defaultValues.published_at.slice(0, 16) : '',
    },
  })

  const platform = watch('platform')

  const addTag = () => {
    const t = tagInput.trim().toLowerCase().replace(/\s+/g, '-')
    if (t && !tags.includes(t)) setTags(prev => [...prev, t])
    setTagInput('')
  }

  const removeTag = (tag: string) => setTags(prev => prev.filter(t => t !== tag))

  const submit = async (data: FormData) => {
    await onSubmit({
      ...data,
      tags,
      url: data.url || undefined,
      notes: data.notes || undefined,
      custom_platform: data.custom_platform || undefined,
      scheduled_at: data.scheduled_at ? new Date(data.scheduled_at).toISOString() : undefined,
      published_at: data.published_at ? new Date(data.published_at).toISOString() : undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit(submit)} className={styles.form}>
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.sectionEyebrow}>Setup</div>
            <h2 className={styles.sectionTitle}>Publishing details</h2>
          </div>
          <p className={styles.sectionDescription}>Choose the channel, status, and headline so the post is easy to manage later.</p>
        </div>

        <div className={styles.grid2}>
          <div className={styles.field}>
            <label className={styles.label}>Platform</label>
            <select {...register('platform')} className={styles.select}>
              {ALL_PLATFORMS.map(p => (
                <option key={p} value={p}>{PLATFORM_CONFIG[p].icon} {PLATFORM_CONFIG[p].label}</option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Status</label>
            <select {...register('status')} className={styles.select}>
              {ALL_STATUSES.map(s => (
                <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
              ))}
            </select>
          </div>
        </div>

        {platform === 'custom' && (
          <div className={styles.field}>
            <label className={styles.label}>Custom Platform Name</label>
            <input {...register('custom_platform')} placeholder="e.g. Mastodon, Bluesky…" />
            {errors.custom_platform && <span className={styles.error}>{errors.custom_platform.message}</span>}
          </div>
        )}

        <div className={styles.field}>
          <label className={styles.label}>Title</label>
          <input {...register('title')} placeholder="Post title or headline…" />
          {errors.title && <span className={styles.error}>{errors.title.message}</span>}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.sectionEyebrow}>Message</div>
            <h2 className={styles.sectionTitle}>Content and context</h2>
          </div>
          <p className={styles.sectionDescription}>Keep the core message, tags, and reference link together for easier publishing and review.</p>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>
            <MessageSquareText size={14} />
            Content
          </label>
          <textarea {...register('content')} rows={8} placeholder="Write your post content here…" className={styles.textarea} />
          {errors.content && <span className={styles.error}>{errors.content.message}</span>}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>
            <Tags size={14} />
            Tags
          </label>
          <div className={styles.tagRow}>
            <input
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
              placeholder="Add tag and press Enter…"
              style={{ flex: 1 }}
            />
            <Button type="button" variant="outline" size="sm" onClick={addTag}>Add</Button>
          </div>
          {tags.length > 0 && (
            <div className={styles.tagList}>
              {tags.map(t => (
                <span key={t} className={styles.tag}>
                  #{t}
                  <button type="button" onClick={() => removeTag(t)} className={styles.tagRemove}>
                    <X size={10} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>
            <Globe size={14} />
            URL <span className={styles.optional}>(optional)</span>
          </label>
          <input {...register('url')} placeholder="https://…" type="url" />
          {errors.url && <span className={styles.error}>{errors.url.message}</span>}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Notes <span className={styles.optional}>(optional)</span></label>
          <textarea {...register('notes')} rows={3} placeholder="Internal notes, ideas, context…" className={styles.textarea} />
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.sectionEyebrow}>Timeline</div>
            <h2 className={styles.sectionTitle}>Publishing schedule</h2>
          </div>
          <p className={styles.sectionDescription}>Capture planned or completed publishing times for better visibility on the workflow.</p>
        </div>

        <div className={styles.grid2}>
          <div className={styles.field}>
            <label className={styles.label}>
              <CalendarDays size={14} />
              Scheduled At <span className={styles.optional}>(optional)</span>
            </label>
            <input {...register('scheduled_at')} type="datetime-local" />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>
              <CalendarDays size={14} />
              Published At <span className={styles.optional}>(optional)</span>
            </label>
            <input {...register('published_at')} type="datetime-local" />
          </div>
        </div>
      </section>

      <div className={styles.actions}>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>
          {defaultValues?.id ? 'Save Changes' : 'Create Post'}
        </Button>
      </div>
    </form>
  )
}
