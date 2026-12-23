import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ArrowRight, BookOpen, Search, Tag } from 'lucide-react'
import { docsService, type DocsReaderResponse } from '../services/docsService'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { getCurrentLang, pickLocalized } from '@/i18n'

export default function DocsHubPage() {
  const { version: versionParam } = useParams<{ version?: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { i18n } = useTranslation()
  const lang = getCurrentLang(i18n.language)

  const [searchInput, setSearchInput] = useState('')
  const debouncedQuery = useDebounce(searchInput, 250)

  const { data, isLoading, isFetching, isPlaceholderData } = useQuery({
    queryKey: ['public-docs-hub', versionParam || 'default', debouncedQuery],
    queryFn: () => docsService.getPublicDocsHub(versionParam, debouncedQuery),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 10,
  })

  // Hydrate all chapters & version-specific hub key into cache for 0ms navigation
  useEffect(() => {
    if (!data?.active_version || debouncedQuery.trim() !== '') return
    const ver = data.active_version.version

    if (!versionParam) {
      queryClient.setQueryData(['public-docs-hub', ver, ''], data)
    }

    data.guides.forEach((g) => {
      g.pages.forEach((pg, idx) => {
        if (pg.content_id === undefined && pg.content_en === undefined) return
        const payload: DocsReaderResponse = {
          versions: data.versions,
          active_version: data.active_version!,
          all_guides: data.guides,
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
  }, [data, debouncedQuery, versionParam, queryClient])

  const versions = data?.versions ?? []
  const activeVersion = data?.active_version ?? null
  const guides = data?.guides ?? []
  const searchResults = data?.search_results ?? []

  return (
    <div className="bg-[#F6F7F5] text-[#101D35] min-h-[75vh]">
      {/* PKP Docs Hub Hero — Compact & Dense */}
      <section
        className="relative overflow-hidden border-b border-[#A7B5C4]/40 py-7 sm:py-8"
        style={{ background: 'linear-gradient(135deg, #0B1528 0%, #101D35 55%, #162B47 100%)' }}
      >
        <div className="absolute top-0 left-0 h-[3px] w-full bg-gradient-to-r from-[#B49A68] via-[#3C7892] to-transparent" />
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68] mb-1">
                {lang === 'en' ? 'DOCUMENTATION & TUTORIAL HUB' : 'PUSAT DOKUMENTASI & TUTORIAL IAMJOS'}
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl lg:text-[32px] font-medium leading-tight tracking-[-0.025em] text-[#F6F7F5]">
                {lang === 'en' ? 'IamJOS User & Editorial Guides' : 'Panduan Pengguna & Editorial IamJOS'}
              </h1>
              <p className="mt-1.5 max-w-2xl text-xs sm:text-sm leading-relaxed tracking-[-0.015em] text-slate-200">
                {lang === 'en'
                  ? 'Role-based tutorials for authors, editors, peer reviewers, journal managers, and system administrators.'
                  : 'Tutorial langkah demi langkah untuk penulis, editor, penelaah (reviewer), pengelola jurnal, dan administrator sistem.'}
              </p>
            </div>

            {/* Version Switcher & Search */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto shrink-0">
              {versions.length > 0 && (
                <div className="flex items-center gap-2 border border-[#A7B5C4]/40 bg-[#0B1528]/90 px-3 py-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#B49A68] shrink-0" />
                  <select
                    aria-label="Select documentation version"
                    value={activeVersion?.version || ''}
                    onChange={(e) => navigate(`/docs/${e.target.value}`)}
                    className="bg-transparent text-xs font-semibold text-[#F6F7F5] focus:outline-none cursor-pointer"
                  >
                    {versions.map((v) => (
                      <option key={v.id} value={v.version} className="bg-[#101D35] text-white">
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="relative flex-1 sm:w-56">
                <Search className="w-3.5 h-3.5 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={lang === 'en' ? 'Search tutorials...' : 'Cari topik tutorial...'}
                  className="w-full border border-[#A7B5C4]/40 bg-white/10 py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-300 focus:border-[#B49A68] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {activeVersion && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#A7B5C4]/20 pt-3 text-xs text-slate-300">
              <span>
                {lang === 'en' ? 'Viewing documentation for:' : 'Menampilkan dokumentasi versi:'}{' '}
                <strong className="text-[#F6F7F5]">{activeVersion.label}</strong>
              </span>
              <Link
                to="/releases"
                className="font-semibold text-[#B49A68] hover:text-white transition-colors"
              >
                {lang === 'en' ? 'View Release Notes & Changelog →' : 'Lihat Catatan Rilis & Changelog →'}
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Main Hub Content */}
      <section className="mx-auto max-w-7xl px-5 py-8">
        {isPlaceholderData && isFetching && (
          <div className="mb-4 h-[2px] w-full bg-[#3C7892]/20 overflow-hidden">
            <div className="h-full w-1/2 bg-[#3C7892] animate-pulse" />
          </div>
        )}
        {isLoading && !data ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="border border-[#A7B5C4]/45 bg-white p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 bg-slate-200 animate-pulse" />
                    <div className="h-3.5 w-20 bg-slate-200 animate-pulse" />
                  </div>
                  <div className="h-3 w-12 bg-slate-100 animate-pulse" />
                </div>
                <div className="h-5 w-4/5 bg-slate-200 animate-pulse" />
                <div className="h-3.5 w-full bg-slate-100 animate-pulse" />
                <div className="h-3.5 w-2/3 bg-slate-100 animate-pulse" />
                <div className="border-t border-[#A7B5C4]/25 pt-2.5 space-y-1.5">
                  <div className="h-3.5 w-3/4 bg-slate-100 animate-pulse" />
                  <div className="h-3.5 w-2/3 bg-slate-100 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : debouncedQuery.trim() !== '' ? (
          /* Search Results View */
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-serif text-2xl font-medium text-[#101D35]">
                {lang === 'en'
                  ? `Search Results for "${debouncedQuery}" (${searchResults.length})`
                  : `Hasil Pencarian "${debouncedQuery}" (${searchResults.length})`}
              </h2>
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="text-xs font-semibold text-[#3C7892] hover:text-[#101D35]"
              >
                {lang === 'en' ? 'Clear search' : 'Reset pencarian'}
              </button>
            </div>

            {searchResults.length === 0 ? (
              <div className="border border-[#A7B5C4]/45 bg-white p-8 text-center text-sm text-slate-700">
                {lang === 'en'
                  ? 'No matching tutorial chapters found for this version.'
                  : 'Tidak ditemukan bab tutorial yang cocok pada versi ini.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {searchResults.map((hit) => (
                  <Link
                    key={hit.id}
                    to={`/docs/${hit.version}/${hit.guide_slug}/${hit.page_slug}`}
                    className="iamjos-card-premium bg-white p-5 block"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-1">
                      {pickLocalized(lang, hit.guide_title_id, hit.guide_title_en)}
                    </p>
                    <h3 className="text-base font-semibold tracking-[-0.02em] text-[#101D35] mb-1.5">
                      {pickLocalized(lang, hit.title_id, hit.title_en)}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-700 line-clamp-2">
                      {pickLocalized(lang, hit.excerpt_id, hit.excerpt_en)}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ) : guides.length === 0 ? (
          <div className="border border-[#A7B5C4]/45 bg-white p-10 text-center text-sm text-slate-700">
            {lang === 'en'
              ? 'No documentation guides published for this version yet.'
              : 'Belum ada panduan dokumentasi yang dipublikasikan untuk versi ini.'}
          </div>
        ) : (
          /* Role-Based Guides Grid — Compact & Dense */
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {guides.map((guide, idx) => {
              const code = String(idx + 1).padStart(2, '0')
              const roleBadge = pickLocalized(lang, guide.role_badge_id, guide.role_badge_en)
              const title = pickLocalized(lang, guide.title_id, guide.title_en)
              const desc = pickLocalized(lang, guide.description_id, guide.description_en)
              const targetUrl = guide.first_page_slug
                ? `/docs/${activeVersion?.version}/${guide.slug}/${guide.first_page_slug}`
                : `/docs/${activeVersion?.version}/${guide.slug}`

              return (
                <div
                  key={guide.id}
                  className="iamjos-card-premium bg-white p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="iamjos-card-badge inline-flex h-7 w-7 shrink-0 items-center justify-center border border-[#3C7892]/40 bg-[#3C7892]/10 font-serif text-xs font-semibold tabular-nums text-[#3C7892]">
                          {code}
                        </span>
                        {roleBadge && (
                          <span className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] truncate">
                            {roleBadge}
                          </span>
                        )}
                      </div>
                      <span className="shrink-0 text-[11px] font-semibold text-slate-600 tabular-nums">
                        {guide.pages_count ?? guide.pages.length}{' '}
                        {lang === 'en' ? 'chapters' : 'bab'}
                      </span>
                    </div>

                    <h2 className="text-base font-semibold leading-snug tracking-[-0.02em] text-[#101D35] mb-1.5">
                      {title}
                    </h2>
                    {desc && (
                      <p className="text-xs sm:text-sm leading-relaxed tracking-[-0.015em] text-slate-700 mb-3 line-clamp-2">
                        {desc}
                      </p>
                    )}

                    {/* Quick chapter links */}
                    {guide.pages.length > 0 && (
                      <ul className="space-y-1 border-t border-[#A7B5C4]/25 pt-2.5 mb-3.5">
                        {guide.pages.slice(0, 3).map((pg) => (
                          <li key={pg.id}>
                            <Link
                              to={`/docs/${activeVersion?.version}/${guide.slug}/${pg.slug}`}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-[#3C7892] transition-colors"
                            >
                              <BookOpen className="w-3.5 h-3.5 text-[#3C7892] shrink-0" />
                              <span className="truncate">
                                {pickLocalized(lang, pg.title_id, pg.title_en)}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <Link
                    to={targetUrl}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[-0.015em] text-[#101D35] hover:text-[#3C7892] transition-colors"
                  >
                    <span>{lang === 'en' ? 'Open Guide' : 'Buka Panduan'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
