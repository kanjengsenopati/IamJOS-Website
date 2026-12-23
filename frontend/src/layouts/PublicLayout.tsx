import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { PublicHeader } from '@/shared/components/layout/PublicHeader'
import { PublicFooter } from '@/shared/components/layout/PublicFooter'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'
import { settingsService } from '@/features/settings/services/settingsService'
import { getCurrentLang, pickLocalized } from '@/i18n'

export default function PublicLayout() {
  const { i18n } = useTranslation()
  const location = useLocation()
  const lang = getCurrentLang(i18n.language)

  const { data: siteSettings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: settingsService.getPublic,
    staleTime: 1000 * 60,
  })

  useEffect(() => {
    if (!siteSettings) return
    const name = siteSettings.site_name || 'IamJOS'
    const tagline = pickLocalized(lang, siteSettings.site_tagline, siteSettings.site_tagline_en)
    document.title = tagline ? `${name} — ${tagline}` : name
    document.documentElement.lang = lang

    const description = pickLocalized(
      lang,
      siteSettings.site_description,
      siteSettings.site_description_en,
    )
    if (description) {
      let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
      if (!meta) {
        meta = document.createElement('meta')
        meta.name = 'description'
        document.head.appendChild(meta)
      }
      meta.content = description
    }
  }, [siteSettings, lang, location.pathname])

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7F5] text-[#101D35] antialiased">
      <PublicHeader />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center">
              <LoadingSpinner size="lg" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  )
}
