import type { PostType } from '@/shared/types'

export interface MediaLike {
  id?: number | null
  file_url?: string | null
  file_path?: string | null
  thumbnail_300?: string | null
  thumbnail_800?: string | null
}

/**
 * Resolve a consistent browser-accessible URL for any media object returned by Laravel.
 */
export function resolveMediaUrl(
  media?: MediaLike | null,
  preferredSize?: '300' | '800',
): string | null {
  if (!media) return null

  if (media.id && media.id > 0) {
    return preferredSize
      ? `/api/media/${media.id}/file?size=${preferredSize}`
      : `/api/media/${media.id}/file`
  }

  if (media.file_url) {
    return media.file_url
  }

  const path =
    (preferredSize === '300' && media.thumbnail_300) ||
    (preferredSize === '800' && media.thumbnail_800) ||
    media.file_path

  if (!path) return null
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
    return path
  }
  return `/storage/${path}`
}

/**
 * Default premium editorial thumbnail fallbacks per post type so no card ever renders blank.
 */
export const DEFAULT_POST_THUMBNAILS: Record<PostType, string> = {
  blog: '/storage/posts/blog-journal-infrastructure.jpg',
  news: '/storage/posts/news-scientific-minimalism.jpg',
  event: '/storage/posts/event-architecture-session.jpg',
}

/**
 * Resolve a post thumbnail URL with guaranteed non-blank fallback by post type.
 */
export function getPostThumbnailUrl(
  media?: MediaLike | null,
  type: PostType = 'blog',
  preferredSize?: '300' | '800',
): string {
  return resolveMediaUrl(media, preferredSize) || DEFAULT_POST_THUMBNAILS[type]
}

/**
 * Build standardized public post detail path: /blog/:slug, /news/:slug, /events/:slug
 */
export function getPublicPostPath(type: PostType, slug: string): string {
  const segment = type === 'event' ? 'events' : type
  return `/${segment}/${slug}`
}
