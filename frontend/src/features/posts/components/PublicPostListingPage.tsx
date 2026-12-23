import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Calendar, MapPin, ChevronLeft, ChevronRight } from 'lucide-react'
import { publicApiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'
import { Text } from '@/shared/components/ui/Text'
import { getCurrentLang } from '@/i18n'
import { getPublicPostPath, resolveMediaUrl } from '@/shared/utils/mediaUrl'
import type { PostData, PostType } from '@/shared/types'

interface PublicPostsResponse {
  success: boolean
  data: {
    data: PostData[]
    meta: {
      current_page: number
      last_page: number
      per_page: number
      total: number
    }
  }
}

function formatDate(dateString?: string | null, lang: 'id' | 'en' = 'id') {
  if (!dateString) return null
  try {
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(dateString))
  } catch {
    return null
  }
}

export default function PublicPostListingPage({ type }: { type: PostType }) {
  const { t, i18n } = useTranslation()
  const lang = getCurrentLang(i18n.language)
  const [page, setPage] = useState(1)

  useEffect(() => {
    setPage(1)
  }, [type])

  const meta =
    type === 'blog'
      ? { title: t('posts.blogTitle'), subtitle: t('posts.blogSubtitle'), badge: t('posts.blogBadge') }
      : type === 'news'
        ? { title: t('posts.newsTitle'), subtitle: t('posts.newsSubtitle'), badge: t('posts.newsBadge') }
        : { title: t('posts.eventTitle'), subtitle: t('posts.eventSubtitle'), badge: t('posts.eventBadge') }

  const { data, isLoading, isError } = useQuery({
    queryKey: ['public-posts', type, page],
    queryFn: () =>
      publicApiClient
        .get<PublicPostsResponse>(ENDPOINTS.PUBLIC.POSTS, {
          params: { type, page },
        })
        .then((res) => res.data.data),
  })

  const posts = data?.data ?? []
  const pagination = data?.meta

  return (
    <div className="max-w-7xl mx-auto px-5 py-10">
      <div className="mb-8">
        <Text.Label className="tracking-[-0.015em] text-[#3C7892] block mb-1">
          {meta.badge}
        </Text.Label>
        <Text.H1 className="tracking-[-0.03em] text-slate-900">{meta.title}</Text.H1>
        <Text.Body className="tracking-[-0.015em] text-slate-700 mt-1">{meta.subtitle}</Text.Body>
      </div>

      {isLoading && (
        <div className="py-16 flex justify-center">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {isError && (
        <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-center">
          <Text.Body className="tracking-[-0.015em] text-red-600">
            {t('posts.loadError')}
          </Text.Body>
        </div>
      )}

      {!isLoading && !isError && posts.length === 0 && (
        <div className="rounded-[24px] bg-white p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-center">
          <Text.Body className="tracking-[-0.015em] text-slate-700">{t('posts.empty')}</Text.Body>
        </div>
      )}

      {!isLoading && !isError && posts.length > 0 && (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => {
              const displayDate =
                type === 'event'
                  ? formatDate(post.event_start_date, lang) || formatDate(post.published_at, lang)
                  : formatDate(post.published_at, lang)
              const imgUrl = resolveMediaUrl(post.featured_image, '800')

              return (
                <Link
                  key={post.id}
                  to={getPublicPostPath(post.type, post.slug)}
                  className="group flex flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={post.title}
                      className="h-44 w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="h-32 w-full bg-slate-100 flex items-center justify-center">
                      <Text.Label className="tracking-[-0.015em] text-slate-600">
                        {meta.badge}
                      </Text.Label>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 min-w-0 mb-2">
                      <Text.Label
                        className="tracking-[-0.015em] text-slate-600 min-w-0 flex-1 whitespace-nowrap truncate"
                        title={post.categories?.[0]?.name || meta.title}
                      >
                        {post.categories?.[0]?.name || meta.title}
                      </Text.Label>
                      {displayDate && (
                        <Text.Caption className="not-italic tracking-[-0.015em] text-slate-600 shrink-0 whitespace-nowrap inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          {displayDate}
                        </Text.Caption>
                      )}
                    </div>

                    <Text.H2
                      className="tracking-[-0.025em] text-slate-800 whitespace-nowrap truncate group-hover:text-blue-600 transition-colors"
                      title={post.title}
                    >
                      {post.title}
                    </Text.H2>

                    {(post.excerpt || post.meta_description) && (
                      <Text.Body className="tracking-[-0.015em] text-slate-700 mt-1.5 line-clamp-2">
                        {post.excerpt || post.meta_description}
                      </Text.Body>
                    )}

                    {type === 'event' && post.event_location && (
                      <div className="mt-3 pt-2 border-t border-slate-100 flex items-center gap-1.5 min-w-0">
                        <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                        <Text.Caption
                          className="not-italic tracking-[-0.015em] text-slate-600 truncate"
                          title={post.event_location}
                        >
                          {post.event_location}
                        </Text.Caption>
                      </div>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>

          {pagination && pagination.last_page > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={pagination.current_page <= 1}
                className="inline-flex items-center gap-1 rounded-[24px] bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-[0_8px_30px_rgb(0,0,0,0.04)] disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4 text-slate-500" />
                {t('posts.prev')}
              </button>
              <Text.Caption className="not-italic tracking-[-0.015em] text-slate-600">
                {t('posts.pageOf', {
                  current: pagination.current_page,
                  total: pagination.last_page,
                })}
              </Text.Caption>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(pagination.last_page, p + 1))}
                disabled={pagination.current_page >= pagination.last_page}
                className="inline-flex items-center gap-1 rounded-[24px] bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-[0_8px_30px_rgb(0,0,0,0.04)] disabled:opacity-50"
              >
                {t('posts.next')}
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
