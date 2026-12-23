// Common API response types
export interface ApiResponse<T> {
  data: T
  message?: string
}

export interface PaginatedMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface PaginatedData<T> {
  data: T[]
  meta: PaginatedMeta
}

// Standard backend response wrapper
export interface ApiSuccessResponse<T> {
  success: boolean
  message: string
  data: T
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
    from: number
    to: number
  }
  links: {
    first: string
    last: string
    prev: string | null
    next: string | null
  }
}

export interface ApiError {
  message: string
  errors?: Record<string, string[]>
}

// User roles
export type UserRole = 'super_admin' | 'admin' | 'editor' | 'viewer'

export function getPrimaryRole(user: User): UserRole {
  return user.roles[0] ?? 'viewer'
}

// Content status
export type ContentStatus = 'draft' | 'published'

// Comment status
export type CommentStatus = 'pending' | 'approved' | 'spam' | 'trashed'

// User type
export interface User {
  id: number
  name: string
  email: string
  roles: UserRole[]
  is_active: boolean
  avatar?: string
  created_at: string
  updated_at?: string
}

// Post type
export type PostType = 'blog' | 'news' | 'event'

export interface PostData {
  id: number
  type: PostType
  title: string
  slug: string
  excerpt?: string | null
  content?: string
  status: ContentStatus
  meta_title: string | null
  meta_description: string | null
  author: { id: number; name: string } | null
  featured_image: {
    id: number
    original_filename: string
    file_path: string
    file_url?: string | null
    thumbnail_300: string | null
    thumbnail_800: string | null
  } | null
  categories: { id: number; name: string; slug: string }[]
  tags: { id: number; name: string; slug: string }[]
  event_start_date: string | null
  event_end_date: string | null
  event_location: string | null
  published_at: string | null
  created_at: string
  updated_at: string
}

/** @deprecated Use PostData instead */
export interface Post {
  id: number
  title: string
  slug: string
  content: string
  excerpt?: string
  status: ContentStatus
  author: User
  featured_image?: Media
  categories: Category[]
  tags: Tag[]
  published_at?: string
  created_at: string
  updated_at: string
}

// Page Builder types
export interface BuilderBlock {
  id: string
  type: string
  props: Record<string, unknown>
}

export interface BuilderLayout {
  version: number
  blocks: BuilderBlock[]
}

// Page type
export interface PageData {
  id: number
  title: string
  slug: string
  content: string | null
  builder_layout: BuilderLayout | null
  status: ContentStatus
  meta_title: string | null
  meta_description: string | null
  author: { id: number; name: string }
  published_at: string | null
  created_at: string
  updated_at: string
}

/** @deprecated Use PageData instead */
export interface Page {
  id: number
  title: string
  slug: string
  content: string
  status: ContentStatus
  author: User
  published_at?: string
  created_at: string
  updated_at: string
}

// Media type
export interface Media {
  id: number
  filename: string
  file_path: string
  file_url: string
  file_size: number
  mime_type: string
  uploader: User
  thumbnails?: {
    small: string   // 150x150
    medium: string  // 300x300
    large: string   // 1024x1024
  }
  created_at: string
}

// Category type
export interface Category {
  id: number
  name: string
  slug: string
  description?: string
  parent_id?: number
  parent?: Category
  children?: Category[]
  posts_count?: number
}

// Tag type
export interface Tag {
  id: number
  name: string
  slug: string
  description?: string
  posts_count?: number
}

// Comment type
export interface Comment {
  id: number
  post_id: number
  author_name: string
  author_email: string
  content: string
  status: CommentStatus
  parent_id?: number
  children?: Comment[]
  created_at: string
}

// Revision type
export interface Revision {
  id: number
  content_type: 'post' | 'page'
  content_id: number
  title: string
  content: string
  excerpt?: string
  created_at: string
}

// Setting type
export interface Setting {
  key: string
  value: string | number | boolean | Record<string, unknown>
  type: 'string' | 'integer' | 'boolean' | 'json'
}

// Menu types
export type MenuPosition = 'header' | 'footer' | 'sidebar' | null

export interface MenuItemData {
  id: number
  menu_id: number
  parent_id: number | null
  label: string
  url: string
  sort_order: number
  children: MenuItemData[]
}

export interface MenuData {
  id: number
  name: string
  position: MenuPosition
  items_count?: number
  items?: MenuItemData[]
  created_at: string
}

// Homepage Configuration types
export type HeroBgPreset = 'dark_blueprint' | 'light_manuscript' | 'editorial_photo'
export type HeroTextAnimation = 'none' | 'fade_up' | 'word_reveal' | 'typewriter' | 'blur_in'
export type HeroAnimationSpeed = 'slow' | 'normal' | 'fast'
export type NewsLayoutMode =
  | 'responsive_grid'
  | 'editorial_magazine'
  | 'asymmetric_grid'
  | 'masonry_grid'
  | 'horizontal_list'
  | 'featured_hero'
  | 'minimalist_archive'
  | 'card_based'
  | 'split_screen'
  | 'magazine_discovery'
export type CapabilityStatus =
  | 'Verified (CMS Layer)'
  | 'Engine Scope (Pending Verification)'
  | 'Planned / Roadmap'

export interface HomepageSectionsVisibility {
  hero: boolean
  promo?: boolean
  agenda?: boolean
  about: boolean
  challenges: boolean
  capabilities: boolean
  architecture: boolean
  ecosystem: boolean
  why: boolean
  publications: boolean
  faq: boolean
  demo: boolean
}

export interface HomepagePromoSection {
  badge: string
  period_label: string
  title: string
  description: string
  cta_label: string
  cta_url: string
  image_id?: number | null
  image_url?: string | null
}

export interface HomepageAgendaSection {
  eyebrow: string
  title: string
  subtitle: string
  cta_text: string
}

export interface HomepageLocaleSections {
  hero: {
    eyebrow: string
    title: string
    subtitle: string
    cta_label: string
    cta_url: string
    secondary_cta_label: string
    secondary_cta_url: string
    focus_panel_title: string
    focus_panel_badge: string
    focus_items: { label: string; value: string }[]
  }
  about: {
    eyebrow: string
    title: string
    paragraphs: string[]
  }
  challenges: {
    eyebrow: string
    title: string
    items: { num: string; title: string; body: string }[]
  }
  capabilities: {
    eyebrow: string
    title: string
    note: string
    items: { code: string; title: string; description: string; status: CapabilityStatus }[]
  }
  architecture: {
    eyebrow: string
    title: string
    description: string
    pillars: { title: string; body: string }[]
    diagram_title: string
    layers: {
      badge: string
      items: string
      connector: string
      style: 'dark' | 'accent' | 'dashed'
    }[]
  }
  ecosystem: {
    eyebrow: string
    title: string
    cards: { title: string; body: string }[]
  }
  why: {
    eyebrow: string
    title: string
    cards: { title: string; body: string }[]
  }
  publications: {
    eyebrow: string
    title: string
    cta_text: string
  }
  promo?: HomepagePromoSection
  agenda?: HomepageAgendaSection
  faq: {
    title: string
  }
  demo: {
    eyebrow: string
    title: string
    description: string
    audience_label: string
    audience_text: string
    scope_label: string
    scope_text: string
    submit_label: string
    success_title: string
    roles: string[]
  }
}

export interface HomepageSectionsConfig {
  visibility: HomepageSectionsVisibility
  layout?: {
    frontpage_news_layout?: NewsLayoutMode
    listing_news_layout?: NewsLayoutMode
  }
  id: HomepageLocaleSections
  en: HomepageLocaleSections
}

export interface FeatureBlock {
  enabled: boolean
  icon_id: number | null
  title: string | null
  desc: string | null
}

export interface HomepageConfigData {
  id?: number
  hero_eyebrow?: string | null
  hero_title: string | null
  hero_subtitle: string | null
  hero_cta_label: string | null
  hero_cta_url: string | null
  hero_secondary_cta_label?: string | null
  hero_secondary_cta_url?: string | null
  hero_bg_preset?: HeroBgPreset | null
  hero_bg_image_id: number | null
  hero_bg_image_url?: string | null
  hero_grid_opacity?: number | null
  hero_overlay_opacity?: number | null
  hero_show_focus_panel?: boolean | null
  hero_text_animation?: HeroTextAnimation | null
  hero_text_animation_speed?: HeroAnimationSpeed | null
  feature_block_1_enabled: boolean
  feature_block_1_icon_id: number | null
  feature_block_1_title: string | null
  feature_block_1_desc: string | null
  feature_block_2_enabled: boolean
  feature_block_2_icon_id: number | null
  feature_block_2_title: string | null
  feature_block_2_desc: string | null
  feature_block_3_enabled: boolean
  feature_block_3_icon_id: number | null
  feature_block_3_title: string | null
  feature_block_3_desc: string | null
  builder_layout: BuilderLayout | null
  sections_config?: HomepageSectionsConfig | null
  updated_at: string | null
}

export interface FaqItem {
  id: number
  question: string
  question_en?: string | null
  answer: string
  answer_en?: string | null
  order_index: number
  status?: ContentStatus
  creator?: { id: number; name: string } | null
  created_at?: string
  updated_at?: string
}

export type DemoRequestStatus = 'new' | 'contacted' | 'scheduled' | 'archived'

export interface DemoRequestItem {
  id: number
  name: string
  institution: string
  role: string | null
  email: string
  notes: string | null
  status: DemoRequestStatus
  admin_notes: string | null
  created_at: string
  updated_at: string
}

// Dashboard stats type
export interface DashboardStats {
  posts_count: number
  pages_count: number
  comments_count: number
  users_count: number
  pending_comments: number
  recent_posts: Post[]
  recent_comments: Comment[]
}
