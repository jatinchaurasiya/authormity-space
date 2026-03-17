// Database types for Authormity.space

export type SubscriptionTier = 'free' | 'pro' | 'team'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  linkedin_id: string | null
  linkedin_access_token: string | null
  linkedin_refresh_token: string | null
  subscription_tier: SubscriptionTier
  subscription_id: string | null
  voice_profile: VoiceProfile | null
  created_at: string
  updated_at: string
}

export interface VoiceProfile {
  sentenceLength: 'short' | 'medium' | 'long'
  vocabularyStyle: string[]
  hookStyles: string[]
  ctaPatterns: string[]
  emojiUsage: 'none' | 'moderate' | 'much'
  contractionUsage: 'rare' | 'normal' | 'frequent'
  samplePosts: string[]
}

export interface Post {
  id: string
  user_id: string
  content: string
  title: string | null
  status: 'draft' | 'scheduled' | 'published'
  linkedin_post_id: string | null
  scheduled_at: string | null
  published_at: string | null
  created_at: string
  updated_at: string
}

export interface SwipeFile {
  id: string
  user_id: string
  source_url: string | null
  content: string
  author_name: string | null
  folder: string
  tags: string[]
  ai_hook_style: string | null
  ai_tone: string | null
  ai_content_type: string | null
  notes: string | null
  times_used: number
  is_team_shared: boolean
  created_at: string
}

export interface ViralPost {
  id: string
  content: string
  author_name: string | null
  niche: string[]
  content_type: string
  engagement_tier: 'high' | 'medium' | 'low'
  hook_style: string | null
  word_count: number
  save_count: number
  is_featured: boolean
  added_at: string
}

export interface CarouselSlide {
  id: string
  type: 'cover' | 'content' | 'cta'
  title: string
  content: string
}

export interface CarouselProject {
  id: string
  user_id: string
  title: string
  slide_count: number
  slides_json: CarouselSlide[]
  template_name: string
  brand_primary_color: string
  brand_secondary_color: string
  font_name: string
  status: 'draft' | 'published'
  created_at: string
  updated_at: string
}

export interface EngagementPerson {
  id: string
  user_id: string
  person_name: string
  linkedin_url: string
  category: 'potential_client' | 'peer' | 'thought_leader' | 'past_client' | 'custom'
  priority: 'high' | 'medium' | 'low'
  last_engaged_at: string | null
  notes: string | null
  is_active: boolean
  created_at: string
}

export interface TopCommenter {
  id: string
  user_id: string
  commenter_name: string
  linkedin_url: string | null
  linkedin_headline: string | null
  comment_count: number
  category: 'fan' | 'potential_client' | 'peer' | 'collaborator' | 'influencer'
  reciprocity_count: number
  last_comment_date: string | null
  first_comment_date: string | null
  is_top_commenter: boolean
  notes: string | null
  created_at: string
}

export interface CommentTemplate {
  id: string
  user_id: string
  label: string
  content: string
  intent: 'add_value' | 'agree_expand' | 'question' | 'disagree'
  use_count: number
  created_at: string
}

export interface PostAnalytics {
  id: string
  user_id: string
  post_id: string
  impressions: number
  likes: number
  comments: number
  shares: number
  reposts: number
  follows_gained: number
  engagement_rate: number
  recorded_at: string
  created_at: string
}