import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X, ChevronDown, Globe } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { publicApiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import { settingsService } from '@/features/settings/services/settingsService'
import { getCurrentLang, pickLocalized, setAppLanguage, type AppLang } from '@/i18n'
import type { ApiSuccessResponse, MenuData, MenuItemData } from '@/shared/types'

function SmartNavLink({
  href,
  className,
  onClick,
  children,
}: {
  href: string
  className?: string
  onClick?: () => void
  children: ReactNode
}) {
  const url = href || '/'
  const isExternal =
    url.startsWith('http://') || url.startsWith('https://') || url.startsWith('mailto:')
  const isAnchor = url.startsWith('#') || url.startsWith('/#')

  if (isExternal) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={className}
      >
        {children}
      </a>
    )
  }

  if (isAnchor) {
    return (
      <a href={url} onClick={onClick} className={className}>
        {children}
      </a>
    )
  }

  return (
    <Link to={url} onClick={onClick} className={className}>
      {children}
    </Link>
  )
}

function LanguageSwitcher({
  lang,
  onChange,
}: {
  lang: AppLang
  onChange: (next: AppLang) => void
}) {
  return (
    <div
      className="inline-flex items-center rounded-lg border border-[#A7B5C4]/60 bg-white/80 p-0.5 text-[11px] font-bold tracking-[-0.015em]"
      role="group"
      aria-label="Language switcher"
    >
      <Globe size={13} className="mx-1.5 text-slate-500 hidden sm:block" aria-hidden="true" />
      <button
        type="button"
        onClick={() => onChange('id')}
        className={`rounded-md px-2 py-1 transition-colors ${
          lang === 'id'
            ? 'bg-[#101D35] text-[#F6F7F5]'
            : 'text-slate-600 hover:text-[#101D35]'
        }`}
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => onChange('en')}
        className={`rounded-md px-2 py-1 transition-colors ${
          lang === 'en'
            ? 'bg-[#101D35] text-[#F6F7F5]'
            : 'text-slate-600 hover:text-[#101D35]'
        }`}
      >
        EN
      </button>
    </div>
  )
}

export function PublicHeader() {
  const { t, i18n } = useTranslation()
  const lang = getCurrentLang(i18n.language)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null)

  const { data: headerMenu } = useQuery({
    queryKey: ['public-menu', 'header'],
    queryFn: () =>
      publicApiClient
        .get<ApiSuccessResponse<MenuData>>(ENDPOINTS.PUBLIC.MENU_BY_POSITION('header'))
        .then((res) => res.data.data)
        .catch(() => null),
  })

  const { data: siteSettings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: settingsService.getPublic,
    staleTime: 1000 * 60,
  })

  const menuItems = headerMenu?.items ?? []
  const siteName = siteSettings?.site_name || ''
  const siteTagline = pickLocalized(
    lang,
    siteSettings?.site_tagline,
    siteSettings?.site_tagline_en,
  )
  const maintenanceMsg = pickLocalized(
    lang,
    siteSettings?.maintenance_message,
    siteSettings?.maintenance_message_en,
  )
  const ctaLabel =
    pickLocalized(lang, siteSettings?.header_cta_label, siteSettings?.header_cta_label_en) ||
    t('nav.requestDemo')
  const ctaUrl = siteSettings?.header_cta_url || '/#demonstration'

  return (
    <header className="sticky top-0 z-30 border-b border-[#A7B5C4]/35 bg-[#F6F7F5]/90 backdrop-blur-md">
      {siteSettings?.maintenance_mode && (
        <div className="bg-[#101D35] px-5 py-1.5 text-center text-xs font-medium tracking-[-0.015em] text-[#F6F7F5]">
          {maintenanceMsg}
          {siteSettings.contact_email ? ` — ${siteSettings.contact_email}` : ''}
        </div>
      )}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5">
        {/* Brand Identity */}
        <Link to="/" className="flex items-center gap-3 text-[#101D35] shrink-0">
          {siteSettings?.site_logo_url ? (
            <img
              src={siteSettings.site_logo_url}
              alt={siteName || 'IamJOS'}
              className="h-8 w-8 rounded-lg object-contain border border-[#101D35]/15 bg-[#101D35] p-1"
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center border border-[#101D35] bg-[#101D35]">
              <span className="font-serif text-sm font-semibold tracking-[-0.02em] text-[#F6F7F5]">
                {(siteName || 'IJ').slice(0, 2).toUpperCase()}
              </span>
            </div>
          )}
          <div className="flex flex-col leading-none">
            <span className="text-[15px] font-bold tracking-[-0.025em] text-[#101D35]">
              {siteName}
            </span>
            {siteTagline && (
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-[-0.015em] text-slate-600 mt-0.5">
                {siteTagline}
              </span>
            )}
          </div>
        </Link>

        {/* Desktop Navigation (100% Dynamic from DB Menu) */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
          {menuItems.map((item: MenuItemData) => {
            const hasChildren = item.children && item.children.length > 0
            return (
              <div
                key={item.id}
                className="relative"
                onMouseEnter={() => hasChildren && setActiveDropdown(item.id)}
                onMouseLeave={() => hasChildren && setActiveDropdown(null)}
              >
                {hasChildren ? (
                  <button
                    type="button"
                    className="flex items-center gap-1 py-2 text-sm font-medium tracking-[-0.015em] text-slate-700 hover:text-[#101D35] transition-colors"
                  >
                    <span>{item.label}</span>
                    <ChevronDown size={14} className="text-slate-500" />
                  </button>
                ) : (
                  <SmartNavLink
                    href={item.url}
                    className="block py-2 text-sm font-medium tracking-[-0.015em] text-slate-700 hover:text-[#101D35] transition-colors whitespace-nowrap"
                  >
                    {item.label}
                  </SmartNavLink>
                )}

                {hasChildren && activeDropdown === item.id && (
                  <div className="absolute left-0 top-full w-52 border border-[#A7B5C4]/40 bg-white py-1.5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                    {item.children.map((child: MenuItemData) => (
                      <SmartNavLink
                        key={child.id}
                        href={child.url}
                        className="block px-4 py-2 text-sm tracking-[-0.015em] text-slate-700 hover:bg-[#F6F7F5] hover:text-[#101D35] transition-colors"
                      >
                        {child.label}
                      </SmartNavLink>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        {/* Action CTA + Language Switcher */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <LanguageSwitcher lang={lang} onChange={setAppLanguage} />
          {ctaLabel && (
            <SmartNavLink
              href={ctaUrl}
              className="border border-[#101D35] bg-[#101D35] px-4 py-2 text-xs font-semibold uppercase tracking-[-0.015em] text-[#F6F7F5] hover:bg-[#3C7892] hover:border-[#3C7892] transition-colors whitespace-nowrap"
            >
              {ctaLabel}
            </SmartNavLink>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher lang={lang} onChange={setAppLanguage} />
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 text-slate-700 hover:text-[#101D35]"
            aria-label={t('nav.toggleMenu')}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-[#A7B5C4]/35 bg-[#F6F7F5] px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {menuItems.map((item: MenuItemData) => {
              const hasChildren = item.children && item.children.length > 0
              return (
                <div key={item.id} className="space-y-1">
                  {hasChildren ? (
                    <>
                      <div className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                        {item.label}
                      </div>
                      <div className="pl-3 flex flex-col gap-1">
                        {item.children.map((child: MenuItemData) => (
                          <SmartNavLink
                            key={child.id}
                            href={child.url}
                            onClick={() => setMobileOpen(false)}
                            className="block px-2 py-1.5 text-sm font-medium text-slate-700 hover:text-[#101D35]"
                          >
                            {child.label}
                          </SmartNavLink>
                        ))}
                      </div>
                    </>
                  ) : (
                    <SmartNavLink
                      href={item.url}
                      onClick={() => setMobileOpen(false)}
                      className="block px-2 py-1.5 text-sm font-medium text-slate-700 hover:text-[#101D35]"
                    >
                      {item.label}
                    </SmartNavLink>
                  )}
                </div>
              )
            })}
            {ctaLabel && (
              <SmartNavLink
                href={ctaUrl}
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-block border border-[#101D35] bg-[#101D35] px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-[-0.015em] text-[#F6F7F5]"
              >
                {ctaLabel}
              </SmartNavLink>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
