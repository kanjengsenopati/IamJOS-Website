import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Calendar, MapPin, Tag as TagIcon, User } from 'lucide-react'
import { publicApiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'
import { getCurrentLang } from '@/i18n'
import { resolveMediaUrl } from '@/shared/utils/mediaUrl'
import type { PostData, PostType } from '@/shared/types'

interface PostDetailPageProps {
  type: PostType
}

export default function PostDetailPage({ type }: PostDetailPageProps) {
  const { slug } = useParams<{ slug: string }>()
  const { t, i18n } = useTranslation()
  const lang = getCurrentLang(i18n.language)

  const listPath = type === 'event' ? '/events' : `/${type}`

  const { data: post, isLoading, isError } = useQuery({
    queryKey: ['public-post', type, slug],
    queryFn: () =>
      publicApiClient
        .get<{ success: boolean; data: PostData }>(
          ENDPOINTS.PUBLIC.POST_BY_TYPE_SLUG(type, slug!),
        )
        .then((res) => res.data.data),
    enabled: !!slug,
  })

  useEffect(() => {
    if (post) {
      document.title = post.meta_title || post.title
    }
  }, [post])

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (isError || !post) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-5 text-center">
        <h1 className="font-serif text-3xl font-medium text-[#101D35] mb-2">
          {t('posts.notFoundTitle')}
        </h1>
        <p className="text-sm text-slate-600 mb-6 max-w-md">{t('posts.notFoundDesc')}</p>
        <Link
          to={listPath}
          className="inline-flex items-center gap-2 border border-[#101D35] bg-[#101D35] px-5 py-2.5 text-sm font-semibold text-[#F6F7F5] hover:bg-[#3C7892] hover:border-[#3C7892] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('posts.backToList')}
        </Link>
      </div>
    )
  }

  const locale = lang === 'en' ? 'en-US' : 'id-ID'
  const formatDate = (val?: string | null) =>
    val
      ? new Date(val).toLocaleDateString(locale, {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : null

  const coverUrl = resolveMediaUrl(post.featured_image, '800')

  return (
    <article className="bg-[#F6F7F5] pb-20">
      {/* Header Banner — Compact & Dense */}
      <header className="border-b border-[#A7B5C4]/40 bg-[#101D35] text-[#F6F7F5]">
        <div className="mx-auto max-w-4xl px-5 py-8 sm:py-9">
          <Link
            to={listPath}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[-0.015em] text-[#B49A68] hover:text-[#F6F7F5] transition-colors mb-3.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t('posts.backToList')}
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="border border-[#B49A68]/60 bg-[#B49A68]/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68]">
              {post.type}
            </span>
            {post.categories?.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="border border-[#A7B5C4]/40 px-2.5 py-0.5 text-[11px] font-semibold tracking-[-0.015em] text-[#CBD5E1] hover:border-[#F6F7F5] hover:text-white transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-medium leading-tight tracking-[-0.025em] text-[#F6F7F5]">
            {post.title}
          </h1>

          {(post.excerpt || post.meta_description) && (
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed tracking-[-0.015em] text-[#CBD5E1]">
              {post.excerpt || post.meta_description}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-[#A7B5C4]">
            {post.author?.name && (
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#B49A68]" />
                {post.author.name}
              </span>
            )}
            {(post.published_at || post.created_at) && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#B49A68]" />
                {t('posts.publishedOn')}: {formatDate(post.published_at || post.created_at)}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Body Container */}
      <div className="mx-auto max-w-4xl px-5 -mt-6">
        <div className="rounded-[24px] bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
          {coverUrl && (
            <img
              src={coverUrl}
              alt={post.title}
              className="w-full max-h-[420px] object-cover border-b border-slate-100"
            />
          )}

          {post.type === 'event' && (post.event_start_date || post.event_location) && (
            <div className="border-b border-[#A7B5C4]/30 bg-[#F6F7F5] px-6 sm:px-8 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {post.event_start_date && (
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-[#3C7892] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                      {t('posts.eventSchedule')}
                    </p>
                    <p className="text-sm font-semibold text-[#101D35]">
                      {formatDate(post.event_start_date)}
                      {post.event_end_date && post.event_end_date !== post.event_start_date
                        ? ` — ${formatDate(post.event_end_date)}`
                        : ''}
                    </p>
                  </div>
                </div>
              )}
              {post.event_location && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#3C7892] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                      {t('posts.eventLocation')}
                    </p>
                    <p className="text-sm font-semibold text-[#101D35]">{post.event_location}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="px-6 sm:px-8 py-7 sm:py-8">
            <div
              className="iamjos-prose"
              dangerouslySetInnerHTML={{ __html: post.content || '' }}
            />

            {post.tags && post.tags.length > 0 && (
              <div className="mt-10 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
                <TagIcon className="w-4 h-4 text-slate-500 mr-1" />
                {post.tags.map((tag) => (
                  <Link
                    key={tag.id}
                    to={`/tag/${tag.slug}`}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold tracking-[-0.015em] text-slate-700 hover:bg-[#3C7892] hover:text-white transition-colors"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
