import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Calendar, MapPin, ChevronLeft, ChevronRight } from 'lucide-react'
import { publicApiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'
import { Text } from '@/shared/components/ui/Text'
import { useScrollReveal } from '@/shared/hooks/useScrollReveal'
import { getCurrentLang } from '@/i18n'
import {
  DEFAULT_POST_THUMBNAILS,
  getPostThumbnailUrl,
  getPublicPostPath,
} from '@/shared/utils/mediaUrl'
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
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setPage(1)
  }, [type])

  const meta =
    type === 'blog'
      ? {
          title: t('posts.blogTitle'),
          subtitle: t('posts.blogSubtitle'),
          badge: t('posts.blogBadge'),
          cta: lang === 'en' ? 'Read Article' : 'Baca Artikel',
        }
      : type === 'news'
        ? {
            title: t('posts.newsTitle'),
            subtitle: t('posts.newsSubtitle'),
            badge: t('posts.newsBadge'),
            cta: lang === 'en' ? 'Read News' : 'Baca Berita',
          }
        : {
            title: t('posts.eventTitle'),
            subtitle: t('posts.eventSubtitle'),
            badge: t('posts.eventBadge'),
            cta: lang === 'en' ? 'View Event Details' : 'Lihat Detail Agenda',
          }

  const { data, isLoading, isError } = useQuery({
    queryKey: ['public-posts', type, page],
    queryFn: () =>
      publicApiClient
        .get<PublicPostsResponse>(ENDPOINTS.PUBLIC.POSTS, {
          params: { type, page },
        })
        .then((res) => res.data.data),
    placeholderData: keepPreviousData,
  })

  const posts = data?.data ?? []
  const pagination = data?.meta

  useScrollReveal(containerRef, [type, page, posts.length])

  return (
    <div ref={containerRef} className="bg-[#F6F7F5] min-h-[75vh]">
      <div className="max-w-7xl mx-auto px-5 py-10">
        <div className="mb-8 iamjos-reveal-slide">
          <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-1">
            {meta.badge}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium leading-tight tracking-[-0.025em] text-[#101D35]">
            {meta.title}
          </h1>
          <p className="text-sm sm:text-base leading-relaxed tracking-[-0.015em] text-slate-700 mt-1.5 max-w-2xl">
            {meta.subtitle}
          </p>
        </div>

        {isLoading && !data && (
          <div className="py-16 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        )}

        {isError && (
          <div className="border border-[#A7B5C4]/45 bg-white p-6 text-center">
            <Text.Body className="tracking-[-0.015em] text-red-600">
              {t('posts.loadError')}
            </Text.Body>
          </div>
        )}

        {!isLoading && !isError && posts.length === 0 && (
          <div className="border border-[#A7B5C4]/45 bg-white p-8 text-center">
            <Text.Body className="tracking-[-0.015em] text-slate-700">{t('posts.empty')}</Text.Body>
          </div>
        )}

        {!isError && posts.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {posts.map((post, idx) => {
                const displayDate =
                  type === 'event'
                    ? formatDate(post.event_start_date, lang) || formatDate(post.published_at, lang)
                    : formatDate(post.published_at, lang)
                const imgUrl = getPostThumbnailUrl(post.featured_image, post.type, '800')
                const fallbackUrl = DEFAULT_POST_THUMBNAILS[post.type]
                const pills = [
                  ...(post.categories?.map((c) => c.name) ?? []),
                  ...(post.tags?.map((tg) => tg.name) ?? []),
                ].slice(0, 4)

                return (
                  <Link
                    key={post.id}
                    to={getPublicPostPath(post.type, post.slug)}
                    className="group iamjos-card-premium iamjos-reveal flex flex-col sm:flex-row bg-white overflow-hidden"
                    style={{ transitionDelay: `${(idx % 4) * 70}ms` }}
                  >
                    {/* Left Full-Bleed Premium Thumbnail (~42%) */}
                    <div className="relative sm:w-[42%] aspect-[16/10] sm:aspect-auto sm:min-h-[260px] shrink-0 overflow-hidden bg-[#101D35]">
                      <img
                        src={imgUrl}
                        alt={post.title}
                        onError={(e) => {
                          const target = e.currentTarget
                          if (!target.dataset.fallbackApplied) {
                            target.dataset.fallbackApplied = 'true'
                            target.src = fallbackUrl
                          }
                        }}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1528]/35 via-transparent to-transparent" />
                    </div>

                    {/* Right Editorial Content (~58%) */}
                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6 min-w-0">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68] mb-2">
                          {displayDate && (
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 shrink-0" />
                              {displayDate}
                            </span>
                          )}
                          {displayDate && <span className="text-slate-400">·</span>}
                          <span className="text-[#3C7892]">{meta.badge}</span>
                        </div>

                        <h2
                          className="font-serif text-xl font-medium leading-snug tracking-[-0.02em] text-[#101D35] group-hover:text-[#3C7892] transition-colors line-clamp-2 mb-2.5"
                          title={post.title}
                        >
                          {post.title}
                        </h2>

                        {(post.excerpt || post.meta_description) && (
                          <p className="text-xs sm:text-sm leading-relaxed tracking-[-0.015em] text-slate-700 line-clamp-3 mb-4">
                            {post.excerpt || post.meta_description}
                          </p>
                        )}

                        {type === 'event' && post.event_location && (
                          <div className="mb-3 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                            <MapPin className="w-3.5 h-3.5 text-[#3C7892] shrink-0" />
                            <span className="truncate" title={post.event_location}>
                              {post.event_location}
                            </span>
                          </div>
                        )}

                        {pills.length > 0 && (
                          <div className="mb-5">
                            <p className="text-[10px] font-bold uppercase tracking-[-0.015em] text-slate-600 mb-1.5">
                              {lang === 'en' ? 'Topics & Categories:' : 'Topik & Kategori:'}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {pills.map((label, pIdx) => (
                                <span
                                  key={`${label}-${pIdx}`}
                                  className="border border-[#A7B5C4]/45 bg-[#F6F7F5] px-2.5 py-0.5 text-[11px] font-medium tracking-[-0.015em] text-slate-700"
                                >
                                  {label}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div>
                        <span className="inline-flex items-center gap-1.5 bg-[#101D35] px-4 py-2 text-xs font-semibold tracking-[-0.015em] text-[#F6F7F5] transition-colors group-hover:bg-[#3C7892]">
                          <span>{meta.cta}</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>

            {pagination && pagination.last_page > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={pagination.current_page <= 1}
                  className="inline-flex items-center gap-1 border border-[#A7B5C4]/60 bg-white px-4 py-2 text-xs font-semibold text-[#101D35] hover:border-[#3C7892] disabled:opacity-50"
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
                  className="inline-flex items-center gap-1 border border-[#A7B5C4]/60 bg-white px-4 py-2 text-xs font-semibold text-[#101D35] hover:border-[#3C7892] disabled:opacity-50"
                >
                  {t('posts.next')}
                  <ChevronRight className="w-4 h-4 text-slate-500" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
