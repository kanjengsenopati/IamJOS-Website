import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { publicApiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import { settingsService } from '@/features/settings/services/settingsService'
import { getCurrentLang, pickLocalized } from '@/i18n'
import type { ApiSuccessResponse, MenuData, MenuItemData } from '@/shared/types'

function FooterLink({ item }: { item: MenuItemData }) {
  const url = item.url || '/'
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('mailto:')) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="hover:text-[#F6F7F5] transition-colors"
      >
        {item.label}
      </a>
    )
  }
  if (url.startsWith('#') || url.startsWith('/#')) {
    return (
      <a href={url} className="hover:text-[#F6F7F5] transition-colors">
        {item.label}
      </a>
    )
  }
  return (
    <Link to={url} className="hover:text-[#F6F7F5] transition-colors">
      {item.label}
    </Link>
  )
}

export function PublicFooter() {
  const { t, i18n } = useTranslation()
  const lang = getCurrentLang(i18n.language)
  const year = new Date().getFullYear()

  const { data: footerMenu } = useQuery({
    queryKey: ['public-menu', 'footer'],
    queryFn: () =>
      publicApiClient
        .get<ApiSuccessResponse<MenuData>>(ENDPOINTS.PUBLIC.MENU_BY_POSITION('footer'))
        .then((res) => res.data.data)
        .catch(() => null),
  })

  const { data: siteSettings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: settingsService.getPublic,
    staleTime: 1000 * 60,
  })

  const menuItems = footerMenu?.items ?? []
  const siteName = siteSettings?.site_name || ''
  const siteDescription = pickLocalized(
    lang,
    siteSettings?.site_description,
    siteSettings?.site_description_en,
  )
  const copyrightText = pickLocalized(
    lang,
    siteSettings?.footer_copyright,
    siteSettings?.footer_copyright_en,
  )
  const platformTitle = pickLocalized(
    lang,
    siteSettings?.footer_platform_title,
    siteSettings?.footer_platform_title_en,
  )
  const publicationsTitle = pickLocalized(
    lang,
    siteSettings?.footer_publications_title,
    siteSettings?.footer_publications_title_en,
  )
  const disclaimerText = pickLocalized(
    lang,
    siteSettings?.footer_disclaimer,
    siteSettings?.footer_disclaimer_en,
  )
  const ctaUrl = siteSettings?.header_cta_url || '/#demonstration'

  return (
    <footer className="border-t border-[#A7B5C4]/40 bg-[#101D35] text-[#F6F7F5]">
      <div className="mx-auto max-w-7xl px-5 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-7 w-7 items-center justify-center border border-[#B49A68] bg-[#101D35]">
                <span className="font-serif text-xs font-semibold text-[#F6F7F5]">
                  {(siteName || 'IJ').slice(0, 2).toUpperCase()}
                </span>
              </div>
              <span className="text-base font-bold tracking-[-0.025em] text-[#F6F7F5]">
                {siteName}
              </span>
            </div>
            {siteDescription && (
              <p className="text-sm leading-relaxed tracking-[-0.015em] text-[#A7B5C4] max-w-md">
                {siteDescription}
              </p>
            )}
            {siteSettings?.contact_email && (
              <p className="mt-3 text-xs font-medium tracking-[-0.015em] text-[#B49A68]">
                {t('footer.contactPrefix')} {siteSettings.contact_email}
              </p>
            )}
          </div>

          {/* Sitemap / Dynamic Footer Menu */}
          <div className="md:col-span-3">
            {platformTitle && (
              <h3 className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68] mb-4">
                {platformTitle}
              </h3>
            )}
            <ul className="space-y-2.5 text-sm tracking-[-0.015em] text-[#A7B5C4]">
              {menuItems.map((item: MenuItemData) => (
                <li key={item.id}>
                  <FooterLink item={item} />
                </li>
              ))}
            </ul>
          </div>

          {/* Publications & Engagement */}
          <div className="md:col-span-4">
            {publicationsTitle && (
              <h3 className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68] mb-4">
                {publicationsTitle}
              </h3>
            )}
            <ul className="space-y-2.5 text-sm tracking-[-0.015em] text-[#A7B5C4]">
              <li>
                <Link to="/blog" className="hover:text-[#F6F7F5] transition-colors">
                  {t('footer.blogLink')}
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-[#F6F7F5] transition-colors">
                  {t('footer.newsLink')}
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-[#F6F7F5] transition-colors">
                  {t('footer.eventsLink')}
                </Link>
              </li>
              <li>
                <a href={ctaUrl} className="hover:text-[#F6F7F5] transition-colors">
                  {t('footer.demoLink')}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-[#A7B5C4]/20 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-xs tracking-[-0.015em] text-[#A7B5C4]">
            &copy; {year} {copyrightText}
          </p>
          {disclaimerText && (
            <p className="text-xs tracking-[-0.015em] text-[#A7B5C4]">{disclaimerText}</p>
          )}
        </div>
      </div>
    </footer>
  )
}
