import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { publicApiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'
import { BlockRenderer } from '@/features/page-builder/components/BlockRenderer'
import type { PageBuilderBlock } from '@/features/page-builder/types'
import { getCurrentLang } from '@/i18n'
import type { PageData } from '@/shared/types'

export default function PageDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { t, i18n } = useTranslation()
  const lang = getCurrentLang(i18n.language)

  const { data: page, isLoading, error } = useQuery({
    queryKey: ['public-page', slug],
    queryFn: () =>
      publicApiClient
        .get<{ success: boolean; data: PageData }>(ENDPOINTS.PUBLIC.PAGE_BY_SLUG(slug!))
        .then((res) => res.data.data),
    enabled: !!slug,
  })

  useEffect(() => {
    if (page) {
      document.title = page.meta_title || page.title
    }
  }, [page])

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !page) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-5 text-center">
        <h1 className="font-serif text-3xl font-medium text-[#101D35] mb-2">
          {t('posts.notFoundTitle')}
        </h1>
        <p className="text-sm text-slate-600 mb-6 max-w-md">{t('posts.notFoundDesc')}</p>
        <Link
          to="/"
          className="inline-flex items-center border border-[#101D35] bg-[#101D35] px-5 py-2.5 text-sm font-semibold text-[#F6F7F5] hover:bg-[#3C7892] hover:border-[#3C7892] transition-colors"
        >
          {t('posts.backHome')}
        </Link>
      </div>
    )
  }

  const builderBlocks = page.builder_layout?.blocks as PageBuilderBlock[] | undefined
  if (builderBlocks && builderBlocks.length > 0) {
    return (
      <div className="bg-[#F6F7F5] text-[#101D35]">
        {builderBlocks.map((block) => (
          <BlockRenderer key={block.id} block={block} />
        ))}
      </div>
    )
  }

  return (
    <div className="bg-[#F6F7F5] pb-20">
      {/* Header Banner — Compact & Dense */}
      <div className="border-b border-[#A7B5C4]/40 bg-[#101D35] text-[#F6F7F5]">
        <div className="max-w-4xl mx-auto px-5 py-8 sm:py-9">
          <h1 className="font-serif text-2xl sm:text-3xl font-medium leading-tight tracking-[-0.025em] mb-2">
            {page.title}
          </h1>
          {page.meta_description && (
            <p className="text-sm sm:text-base text-[#CBD5E1] max-w-3xl leading-relaxed tracking-[-0.015em]">
              {page.meta_description}
            </p>
          )}
          <div className="mt-3.5 text-xs text-[#A7B5C4]">
            {t('posts.updatedOn')}:{' '}
            {new Date(page.updated_at).toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-4xl mx-auto px-5 -mt-6">
        <div className="rounded-[24px] bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
          <div className="px-6 sm:px-8 py-7 sm:py-8">
            <div
              className="iamjos-prose"
              dangerouslySetInnerHTML={{ __html: page.content || '' }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
