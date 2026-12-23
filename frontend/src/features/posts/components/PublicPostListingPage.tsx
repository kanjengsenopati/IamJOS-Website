import { useEffect, useRef, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { publicApiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import { useHomepageConfig } from '@/features/homepage/hooks/useHomepage'
import { NewsLayoutRenderer } from './NewsLayoutRenderer'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'
import { Text } from '@/shared/components/ui/Text'
import { useScrollReveal } from '@/shared/hooks/useScrollReveal'
import { getCurrentLang } from '@/i18n'
import type { NewsLayoutMode, PostData, PostType } from '@/shared/types'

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

export default function PublicPostListingPage({ type }: { type: PostType }) {
  const { t, i18n } = useTranslation()
  const lang = getCurrentLang(i18n.language)
  const [page, setPage] = useState(1)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const { data: homepageConfig } = useHomepageConfig()

  useEffect(() => {
    setPage(1)
  }, [type])

  const meta =
    type === 'blog'
      ? {
          title: t('posts.blogTitle'),
          subtitle: t('posts.blogSubtitle'),
          badge: t('posts.blogBadge'),
        }
      : type === 'news'
        ? {
            title: t('posts.newsTitle'),
            subtitle: t('posts.newsSubtitle'),
            badge: t('posts.newsBadge'),
          }
        : {
            title: t('posts.eventTitle'),
            subtitle: t('posts.eventSubtitle'),
            badge: t('posts.eventBadge'),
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

  const activeLayout: NewsLayoutMode =
    type === 'event'
      ? 'horizontal_list'
      : homepageConfig?.sections_config?.layout?.listing_news_layout || 'horizontal_list'

  useScrollReveal(containerRef, [type, page, posts.length, activeLayout])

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
            <NewsLayoutRenderer
              posts={posts}
              layout={activeLayout}
              lang={lang}
              sectionTitle={meta.title}
              sectionEyebrow={meta.badge}
              viewAllUrl={type === 'news' ? '/news' : '/blog'}
            />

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
