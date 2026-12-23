import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Calendar, ChevronLeft, ChevronRight, FolderOpen } from 'lucide-react'
import { publicApiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'
import { Text } from '@/shared/components/ui/Text'
import { getCurrentLang } from '@/i18n'
import { getPublicPostPath, resolveMediaUrl } from '@/shared/utils/mediaUrl'
import type { PostData } from '@/shared/types'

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

export default function CategoryArchivePage() {
  const { slug } = useParams<{ slug: string }>()
  const { t, i18n } = useTranslation()
  const lang = getCurrentLang(i18n.language)
  const [page, setPage] = useState(1)

  useEffect(() => {
    setPage(1)
  }, [slug])

  const { data, isLoading, isError } = useQuery({
    queryKey: ['public-category-posts', slug, page],
    queryFn: () =>
      publicApiClient
        .get<PublicPostsResponse>(ENDPOINTS.PUBLIC.POSTS, {
          params: { category: slug, page },
        })
        .then((res) => res.data.data),
    enabled: !!slug,
  })

  const posts = data?.data ?? []
  const pagination = data?.meta
  const categoryName =
    posts[0]?.categories?.find((c) => c.slug === slug)?.name ||
    (slug ? slug.replace(/-/g, ' ') : '')

  return (
    <div className="max-w-7xl mx-auto px-5 py-10">
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 text-[#3C7892] mb-1">
          <FolderOpen className="w-4 h-4" />
          <Text.Label className="tracking-[-0.015em] text-[#3C7892]">
            {t('posts.categoryArchive')}
          </Text.Label>
        </div>
        <Text.H1 className="tracking-[-0.03em] text-slate-900 capitalize">{categoryName}</Text.H1>
      </div>

      {isLoading && (
        <div className="py-16 flex justify-center">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {isError && (
        <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-center">
          <Text.Body className="text-red-600">{t('posts.loadError')}</Text.Body>
        </div>
      )}

      {!isLoading && !isError && posts.length === 0 && (
        <div className="rounded-[24px] bg-white p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-center">
          <Text.Body className="text-slate-700">{t('posts.empty')}</Text.Body>
        </div>
      )}

      {!isLoading && !isError && posts.length > 0 && (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => {
              const imgUrl = resolveMediaUrl(post.featured_image, '800')
              const dateStr = new Date(post.published_at || post.created_at).toLocaleDateString(
                lang === 'en' ? 'en-US' : 'id-ID',
                { day: 'numeric', month: 'long', year: 'numeric' },
              )
              return (
                <Link
                  key={post.id}
                  to={getPublicPostPath(post.type, post.slug)}
                  className="group flex flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  {imgUrl && (
                    <img
                      src={imgUrl}
                      alt={post.title}
                      className="h-44 w-full object-cover"
                      loading="lazy"
                    />
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 min-w-0 mb-2">
                      <Text.Label className="text-[#3C7892] shrink-0">{post.type}</Text.Label>
                      <Text.Caption className="not-italic text-slate-600 inline-flex items-center gap-1 shrink-0">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {dateStr}
                      </Text.Caption>
                    </div>
                    <Text.H2
                      className="text-slate-800 group-hover:text-blue-600 transition-colors"
                      title={post.title}
                    >
                      {post.title}
                    </Text.H2>
                    {(post.excerpt || post.meta_description) && (
                      <Text.Body className="text-slate-700 mt-1.5 line-clamp-2">
                        {post.excerpt || post.meta_description}
                      </Text.Body>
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
              <Text.Caption className="not-italic text-slate-600">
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
