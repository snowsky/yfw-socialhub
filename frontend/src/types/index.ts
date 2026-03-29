export type Platform =
  | 'reddit'
  | 'linkedin'
  | 'hacker_news'
  | 'lobsters'
  | 'dev_to'
  | 'twitter_x'
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'custom'

export type PostStatus = 'draft' | 'scheduled' | 'published' | 'archived'
export type PublicationStatus = 'pending' | 'publishing' | 'published' | 'failed'

export interface Post {
  id: number
  title: string
  content: string
  platform: Platform
  custom_platform?: string | null
  status: PostStatus
  tags: string[]
  url?: string | null
  notes?: string | null
  scheduled_at?: string | null
  published_at?: string | null
  created_at: string
  updated_at: string
}

export interface PostCreate {
  title: string
  content: string
  platform: Platform
  custom_platform?: string
  status: PostStatus
  tags: string[]
  url?: string
  notes?: string
  scheduled_at?: string
  published_at?: string
}

export type PostUpdate = Partial<PostCreate>

export interface PlatformStat {
  platform: string
  count: number
}

export interface StatusStat {
  status: string
  count: number
}

export interface StatsResponse {
  total_posts: number
  by_platform: PlatformStat[]
  by_status: StatusStat[]
  recent_posts: Post[]
}

export interface PostFilters {
  platform?: Platform
  status?: PostStatus
  tag?: string
  search?: string
}

export interface ConnectedAccount {
  id: number
  owner_key: string
  platform: Platform
  account_label: string
  token_expires_at?: string | null
  scopes: string[]
  metadata_json: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface PostPublication {
  id: number
  post_id: number
  connected_account_id: number
  status: PublicationStatus
  remote_post_id?: string | null
  remote_url?: string | null
  error_message?: string | null
  request_payload?: Record<string, unknown> | null
  response_payload?: Record<string, unknown> | null
  published_at?: string | null
  created_at: string
  updated_at: string
}
