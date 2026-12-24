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
  const partnersTitle = pickLocalized(
    lang,
    siteSettings?.footer_partners_title,
    siteSettings?.footer_partners_title_en,
  )
  const activePartners = (siteSettings?.footer_partners ?? []).filter(
    (p) => p.enabled !== false && (Boolean(p.logo_url?.trim()) || Boolean(p.name?.trim())),
  )
  const ctaUrl = siteSettings?.header_cta_url || '/#demonstration'

  return (
    <footer className="border-t border-[#A7B5C4]/40 bg-[#101D35] text-[#F6F7F5]">
      <div className="mx-auto max-w-7xl px-5 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 items-start">
          {/* Brand Summary & Partners */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              {siteSettings?.site_logo_url ? (
                <img
                  src={siteSettings.site_logo_url}
                  alt={siteName || 'IamJOS'}
                  className="h-7 w-7 rounded object-contain border border-[#B49A68] bg-[#101D35] p-1"
                />
              ) : (
                <div className="flex h-7 w-7 items-center justify-center border border-[#B49A68] bg-[#101D35]">
                  <span className="font-serif text-xs font-semibold text-[#F6F7F5]">
                    {(siteName || 'IJ').slice(0, 2).toUpperCase()}
                  </span>
                </div>
              )}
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

            {activePartners.length > 0 && (
              <div className="mt-5">
                {partnersTitle && (
                  <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#A7B5C4]/80 mb-2.5">
                    {partnersTitle}
                  </p>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-md">
                  {activePartners.map((partner, idx) => {
                    const cardContent = (
                      <>
                        {partner.logo_url ? (
                          <img
                            src={partner.logo_url}
                            alt={partner.name || `Partner ${idx + 1}`}
                            className="max-h-6 w-auto max-w-full object-contain"
                          />
                        ) : (
                          <span className="text-xs font-bold tracking-[-0.015em] text-[#F6F7F5] truncate">
                            {partner.name}
                          </span>
                        )}
                      </>
                    )

                    const cardClasses =
                      'flex h-11 items-center justify-center rounded-lg border border-[#A7B5C4]/25 bg-white/10 px-2.5 transition-all hover:bg-white/20 hover:border-[#B49A68]/60'

                    return partner.link_url ? (
                      <a
                        key={`${partner.name}-${idx}`}
                        href={partner.link_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={partner.name || undefined}
                        aria-label={partner.name || `Partner ${idx + 1}`}
                        className={cardClasses}
                      >
                        {cardContent}
                      </a>
                    ) : (
                      <div
                        key={`${partner.name}-${idx}`}
                        title={partner.name || undefined}
                        className={cardClasses}
                      >
                        {cardContent}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Side: Refined Platform & Publications Columns */}
          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8 md:pl-8 md:border-l md:border-[#A7B5C4]/15">
            <div>
              {platformTitle && (
                <h3 className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68] mb-4 pb-2 border-b border-[#B49A68]/25">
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

            <div>
              {publicationsTitle && (
                <h3 className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68] mb-4 pb-2 border-b border-[#B49A68]/25">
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
