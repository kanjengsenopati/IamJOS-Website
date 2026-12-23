import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, ChevronRight, Search, Tag, X } from 'lucide-react'
import { docsService, type DocsHubResponse, type DocsReaderResponse } from '../services/docsService'
import { getCurrentLang, pickLocalized } from '@/i18n'

interface TocItem {
  id: string
  text: string
  level: 2 | 3
}

function processHtmlAndExtractToc(rawHtml: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = []
  let idx = 0
  const html = rawHtml.replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi, (_match, tag, attrs, inner) => {
    const plain = String(inner).replace(/<[^>]+>/g, '').trim()
    const slugBase = plain
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .slice(0, 48)
    idx += 1
    const id = `${slugBase || 'section'}-${idx}`
    toc.push({
      id,
      text: plain,
      level: tag.toLowerCase() === 'h3' ? 3 : 2,
    })
    const cleanAttrs = String(attrs).replace(/\sid="[^"]*"/i, '')
    return `<${tag}${cleanAttrs} id="${id}" class="scroll-mt-24">${inner}</${tag}>`
  })
  return { html, toc }
}

export default function DocsReaderPage() {
  const { version = '', guide = '', chapter } = useParams<{
    version: string
    guide: string
    chapter?: string
  }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { i18n } = useTranslation()
  const lang = getCurrentLang(i18n.language)
  const [lightbox, setLightbox] = useState<{ src: string; alt: string; caption?: string } | null>(
    null,
  )
  const [expandedGuideIds, setExpandedGuideIds] = useState<number[]>([])
  const [sidebarFilter, setSidebarFilter] = useState('')

  useEffect(() => {
    if (!lightbox) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightbox])

  const handleProseClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null
    if (target && target.tagName === 'IMG') {
      const img = target as HTMLImageElement
      const figure = img.closest('figure')
      const caption = figure?.querySelector('figcaption')?.textContent?.trim() || ''
      setLightbox({ src: img.src, alt: img.alt || 'IamJOS UI Preview', caption })
    }
  }

  const { data, isLoading, isFetching, isPlaceholderData, isError } = useQuery({
    queryKey: ['public-doc-page', version, guide, chapter || 'first'],
    queryFn: () => docsService.getPublicDocPage(version, guide, chapter),
    enabled: Boolean(version && guide),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 10,
  })

  // Hydrate all sibling chapters & Docs Hub into cache for 0ms instant switching
  useEffect(() => {
    if (!data?.active_version || !data.all_guides?.length) return
    const ver = data.active_version.version

    data.all_guides.forEach((g) => {
      g.pages.forEach((pg, idx) => {
        if (pg.content_id === undefined && pg.content_en === undefined) return
        const payload: DocsReaderResponse = {
          versions: data.versions,
          active_version: data.active_version,
          all_guides: data.all_guides,
          guide: {
            id: g.id,
            slug: g.slug,
            role_badge_id: g.role_badge_id,
            role_badge_en: g.role_badge_en,
            title_id: g.title_id,
            title_en: g.title_en,
            description_id: g.description_id,
            description_en: g.description_en,
          },
          pages: g.pages,
          page: pg,
          prev_page:
            idx > 0
              ? {
                  slug: g.pages[idx - 1].slug,
                  title_id: g.pages[idx - 1].title_id,
                  title_en: g.pages[idx - 1].title_en,
                }
              : null,
          next_page:
            idx < g.pages.length - 1
              ? {
                  slug: g.pages[idx + 1].slug,
                  title_id: g.pages[idx + 1].title_id,
                  title_en: g.pages[idx + 1].title_en,
                }
              : null,
        }
        queryClient.setQueryData(['public-doc-page', ver, g.slug, pg.slug], payload)
        if (idx === 0) {
          queryClient.setQueryData(['public-doc-page', ver, g.slug, 'first'], payload)
        }
      })
    })

    const hubPayload: DocsHubResponse = {
      versions: data.versions,
      active_version: data.active_version,
      guides: data.all_guides,
      search_results: [],
    }
    if (!queryClient.getQueryData(['public-docs-hub', ver, ''])) {
      queryClient.setQueryData(['public-docs-hub', ver, ''], hubPayload)
    }
    if (data.active_version.is_default && !queryClient.getQueryData(['public-docs-hub', 'default', ''])) {
      queryClient.setQueryData(['public-docs-hub', 'default', ''], hubPayload)
    }
  }, [data, queryClient])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [version, guide, chapter])

  useEffect(() => {
    if (data?.guide?.id) {
      setExpandedGuideIds((prev) =>
        prev.includes(data.guide.id) ? prev : [...prev, data.guide.id],
      )
    }
  }, [data?.guide?.id])

  const toggleGuideGroup = (guideId: number) => {
    setExpandedGuideIds((prev) =>
      prev.includes(guideId) ? prev.filter((id) => id !== guideId) : [...prev, guideId],
    )
  }

  const rawContent = data
    ? pickLocalized(lang, data.page.content_id, data.page.content_en) || ''
    : ''

  const { html: processedHtml, toc } = useMemo(
    () => processHtmlAndExtractToc(rawContent),
    [rawContent],
  )

  if (isLoading && !data) {
    return (
      <div className="bg-[#F6F7F5] min-h-[75vh]">
        <div className="border-b border-[#A7B5C4]/40 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
            <div className="h-4 w-56 bg-slate-200 animate-pulse" />
            <div className="h-7 w-36 bg-slate-200 animate-pulse" />
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-5 py-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr_220px] lg:items-start">
            <div className="border border-[#A7B5C4]/45 bg-white p-4 space-y-3">
              <div className="h-4 w-24 bg-slate-200 animate-pulse" />
              <div className="h-8 w-full bg-slate-100 animate-pulse" />
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-8 w-full bg-slate-100 animate-pulse" />
              ))}
            </div>
            <div className="border border-[#A7B5C4]/45 bg-white p-6 sm:p-10 space-y-4">
              <div className="h-4 w-32 bg-slate-200 animate-pulse" />
              <div className="h-8 w-3/4 bg-slate-200 animate-pulse" />
              <div className="h-px w-full bg-slate-200 my-4" />
              <div className="h-4 w-full bg-slate-100 animate-pulse" />
              <div className="h-4 w-5/6 bg-slate-100 animate-pulse" />
              <div className="h-48 w-full bg-slate-100 animate-pulse mt-4" />
              <div className="h-4 w-full bg-slate-100 animate-pulse" />
              <div className="h-4 w-4/5 bg-slate-100 animate-pulse" />
            </div>
            <div className="hidden lg:block border border-[#A7B5C4]/45 bg-white p-5 space-y-3">
              <div className="h-3 w-24 bg-slate-200 animate-pulse" />
              <div className="h-3 w-36 bg-slate-100 animate-pulse" />
              <div className="h-3 w-28 bg-slate-100 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-16 text-center">
        <h1 className="font-serif text-3xl font-medium text-[#101D35] mb-3">
          {lang === 'en' ? 'Documentation Page Not Found' : 'Halaman Dokumentasi Tidak Ditemukan'}
        </h1>
        <p className="text-sm text-slate-700 mb-6">
          {lang === 'en'
            ? 'The chapter you requested is not available for this version.'
            : 'Bab tutorial yang Anda cari tidak tersedia pada versi ini.'}
        </p>
        <Link
          to="/docs"
          className="inline-flex items-center gap-2 border border-[#101D35] bg-[#101D35] px-5 py-2.5 text-xs font-semibold text-[#F6F7F5] hover:bg-[#3C7892] hover:border-[#3C7892]"
        >
          <ArrowLeft className="w-4 h-4" />
          {lang === 'en' ? 'Back to Docs Hub' : 'Kembali ke Pusat Dokumentasi'}
        </Link>
      </div>
    )
  }

  const guideTitle = pickLocalized(lang, data.guide.title_id, data.guide.title_en)
  const guideRole = pickLocalized(lang, data.guide.role_badge_id, data.guide.role_badge_en)
  const pageTitle = pickLocalized(lang, data.page.title_id, data.page.title_en)

  return (
    <div className="bg-[#F6F7F5] text-[#101D35] min-h-[75vh]">
      {/* Top Breadcrumb & Version Switcher Bar */}
      <div className="border-b border-[#A7B5C4]/40 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3 text-xs">
          <nav className="flex flex-wrap items-center gap-1.5 text-slate-600" aria-label="Breadcrumb">
            <Link to={`/docs/${data.active_version.version}`} className="font-semibold text-[#3C7892] hover:text-[#101D35]">
              Docs
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-mono font-semibold text-[#101D35]">{data.active_version.version}</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-medium text-slate-700">{guideTitle}</span>
          </nav>

          <div className="flex items-center gap-2">
            <Tag className="w-3.5 h-3.5 text-[#3C7892]" />
            <select
              aria-label="Switch documentation version"
              value={data.active_version.version}
              onChange={(e) => navigate(`/docs/${e.target.value}`)}
              className="border border-[#A7B5C4]/60 bg-[#F6F7F5] px-2.5 py-1 text-xs font-semibold text-[#101D35] focus:border-[#3C7892] focus:outline-none cursor-pointer"
            >
              {data.versions.map((v) => (
                <option key={v.id} value={v.version}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 3-Column PKP Docs Reader Layout */}
      <div className="mx-auto max-w-7xl px-5 py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr_220px] lg:items-start">
          {/* Left Sidebar: All Guides Expandable & Collapsible Tree + Quick Filter */}
          <aside className="border border-[#A7B5C4]/45 bg-white lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] flex flex-col">
            <div className="border-b border-[#A7B5C4]/30 p-4 space-y-3 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <Link
                  to={`/docs/${data.active_version.version}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3C7892] hover:text-[#101D35]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {lang === 'en' ? 'Docs Hub' : 'Pusat Docs'}
                </Link>
                <span className="font-mono text-[11px] font-bold text-slate-600">
                  {(data.all_guides?.length ?? 1)} {lang === 'en' ? 'guides' : 'panduan'}
                </span>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={sidebarFilter}
                  onChange={(e) => setSidebarFilter(e.target.value)}
                  placeholder={lang === 'en' ? 'Filter chapters...' : 'Saring bab panduan...'}
                  className="w-full border border-[#A7B5C4]/60 bg-[#F6F7F5] py-1.5 pl-8 pr-2.5 text-xs text-[#101D35] placeholder:text-slate-500 focus:border-[#3C7892] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <nav
              className="flex-1 overflow-y-auto p-3 space-y-1.5 scrollbar-thin"
              aria-label="Documentation guides"
            >
              {(data.all_guides && data.all_guides.length > 0
                ? data.all_guides
                : [{ ...data.guide, version_id: data.active_version.id, sort_order: 1, pages: data.pages }]
              ).map((g, gIdx) => {
                const needle = sidebarFilter.trim().toLowerCase()
                const gTitle = pickLocalized(lang, g.title_id, g.title_en)
                const gRole = pickLocalized(lang, g.role_badge_id, g.role_badge_en)
                const matchingPages = needle
                  ? g.pages.filter((pg) => {
                      const pTitle = pickLocalized(lang, pg.title_id, pg.title_en).toLowerCase()
                      return (
                        pTitle.includes(needle) ||
                        gTitle.toLowerCase().includes(needle) ||
                        gRole.toLowerCase().includes(needle)
                      )
                    })
                  : g.pages

                if (needle && matchingPages.length === 0) return null

                const isCurrentGuide = g.slug === data.guide.slug
                const isExpanded = Boolean(needle) || expandedGuideIds.includes(g.id)
                const num = String(gIdx + 1).padStart(2, '0')

                return (
                  <div
                    key={g.id}
                    className={`border transition-colors ${
                      isCurrentGuide
                        ? 'border-[#3C7892]/50 bg-[#F6F7F5]/60'
                        : 'border-transparent hover:border-[#A7B5C4]/40'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleGuideGroup(g.id)}
                      aria-expanded={isExpanded}
                      className="flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left transition-colors hover:bg-[#F6F7F5]"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center border font-serif text-[10px] font-bold tabular-nums ${
                            isCurrentGuide
                              ? 'border-[#101D35] bg-[#101D35] text-[#F6F7F5]'
                              : 'border-[#3C7892]/40 bg-[#3C7892]/10 text-[#3C7892]'
                          }`}
                        >
                          {num}
                        </span>
                        <div className="min-w-0 flex-1">
                          <span
                            className="block text-xs font-semibold leading-tight tracking-[-0.015em] text-[#101D35] truncate"
                            title={gTitle}
                          >
                            {gRole || gTitle}
                          </span>
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-3.5 h-3.5 shrink-0 text-slate-500 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180 text-[#3C7892]' : ''
                        }`}
                      />
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                        isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <ul className="space-y-0.5 px-2 pb-2 pt-0.5">
                          {matchingPages.map((pg) => {
                            const active = isCurrentGuide && pg.slug === data.page.slug
                            return (
                              <li key={pg.id}>
                                <Link
                                  to={`/docs/${data.active_version.version}/${g.slug}/${pg.slug}`}
                                  className={`flex items-start gap-2 px-2.5 py-1.5 text-xs font-medium tracking-[-0.015em] transition-colors ${
                                    active
                                      ? 'bg-[#101D35] text-[#F6F7F5] font-semibold'
                                      : 'text-slate-700 hover:bg-white hover:text-[#101D35]'
                                  }`}
                                >
                                  <BookOpen
                                    className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                      active ? 'text-[#B49A68]' : 'text-[#3C7892]'
                                    }`}
                                  />
                                  <span className="leading-snug">
                                    {pickLocalized(lang, pg.title_id, pg.title_en)}
                                  </span>
                                </Link>
                              </li>
                            )
                          })}
                        </ul>
                      </div>
                    </div>
                  </div>
                )
              })}
            </nav>
          </aside>

          {/* Center Column: Main Tutorial Content */}
          <article className="relative border border-[#A7B5C4]/45 bg-white p-6 sm:p-10 min-w-0">
            {isPlaceholderData && isFetching && (
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#3C7892]/25 overflow-hidden">
                <div className="h-full w-1/2 bg-[#3C7892] animate-pulse" />
              </div>
            )}
            <div className={`transition-opacity duration-150 ${isPlaceholderData && isFetching ? 'opacity-65' : 'opacity-100'}`}>
            <div className="border-b border-[#A7B5C4]/30 pb-5 mb-6">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="border border-[#3C7892]/40 bg-[#3C7892]/10 px-2 py-0.5 font-mono text-[11px] font-bold text-[#3C7892]">
                  {data.active_version.version}
                </span>
                {guideRole && (
                  <span className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                    {guideRole}
                  </span>
                )}
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-medium leading-tight tracking-[-0.025em] text-[#101D35]">
                {pageTitle}
              </h1>
            </div>

            <div
              className="iamjos-prose"
              onClick={handleProseClick}
              dangerouslySetInnerHTML={{ __html: processedHtml }}
            />

            {/* Previous / Next Chapter Navigation */}
            <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#A7B5C4]/35 pt-6 sm:grid-cols-2">
              {data.prev_page ? (
                <Link
                  to={`/docs/${data.active_version.version}/${data.guide.slug}/${data.prev_page.slug}`}
                  className="iamjos-card-premium bg-[#F6F7F5]/60 p-4 block"
                >
                  <span className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600 block mb-1">
                    ← {lang === 'en' ? 'Previous Chapter' : 'Bab Sebelumnya'}
                  </span>
                  <span className="text-sm font-semibold text-[#101D35]">
                    {pickLocalized(lang, data.prev_page.title_id, data.prev_page.title_en)}
                  </span>
                </Link>
              ) : (
                <div />
              )}

              {data.next_page && (
                <Link
                  to={`/docs/${data.active_version.version}/${data.guide.slug}/${data.next_page.slug}`}
                  className="iamjos-card-premium bg-[#F6F7F5]/60 p-4 block text-right"
                >
                  <span className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600 block mb-1">
                    {lang === 'en' ? 'Next Chapter' : 'Bab Berikutnya'} →
                  </span>
                  <span className="text-sm font-semibold text-[#101D35] inline-flex items-center gap-1.5">
                    {pickLocalized(lang, data.next_page.title_id, data.next_page.title_en)}
                    <ArrowRight className="w-3.5 h-3.5 text-[#3C7892]" />
                  </span>
                </Link>
              )}
            </div>
            </div>
          </article>

          {/* Right Column: Auto-TOC ("On This Page") */}
          <aside className="hidden lg:block lg:sticky lg:top-24 border border-[#A7B5C4]/45 bg-white p-5">
            <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600 mb-3">
              {lang === 'en' ? 'On This Page' : 'Di Halaman Ini'}
            </p>
            {toc.length === 0 ? (
              <p className="text-xs text-slate-600">
                {lang === 'en' ? 'No subheadings.' : 'Tidak ada sub-bagian.'}
              </p>
            ) : (
              <ul className="space-y-2 border-l border-[#A7B5C4]/40 pl-3 text-xs">
                {toc.map((item) => (
                  <li key={item.id} className={item.level === 3 ? 'pl-2.5' : ''}>
                    <a
                      href={`#${item.id}`}
                      className="block text-slate-700 hover:text-[#3C7892] transition-colors leading-snug"
                    >
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </div>

      {/* Click-to-Zoom Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1528]/90 p-4 sm:p-8 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.alt}
        >
          <div
            className="relative max-w-6xl w-full border border-[#A7B5C4]/40 bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 bg-[#101D35] px-5 py-3 text-white border-b-2 border-[#B49A68]">
              <span className="text-xs font-bold uppercase tracking-[-0.015em] truncate">
                {lightbox.alt}
              </span>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="inline-flex items-center gap-1 border border-[#A7B5C4]/40 px-2.5 py-1 text-xs font-semibold text-[#F6F7F5] hover:bg-white/10"
              >
                <X className="w-3.5 h-3.5" />
                {lang === 'en' ? 'Close' : 'Tutup'}
              </button>
            </div>
            <div className="max-h-[78vh] overflow-auto bg-[#F6F7F5] p-2">
              <img src={lightbox.src} alt={lightbox.alt} className="w-full h-auto block" />
            </div>
            {lightbox.caption && (
              <div className="border-t border-[#A7B5C4]/35 bg-white px-5 py-3 text-xs font-medium text-slate-700">
                {lightbox.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
