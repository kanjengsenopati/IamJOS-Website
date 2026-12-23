import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ArrowRight, BookOpen, Calendar, Tag } from 'lucide-react'
import { docsService, type VersionStatus } from '../services/docsService'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'
import { getCurrentLang, pickLocalized } from '@/i18n'

function statusBadgeStyle(status: VersionStatus) {
  if (status === 'lts' || status === 'current') {
    return 'border-[#3C7892]/40 bg-[#3C7892]/10 text-[#101D35]'
  }
  if (status === 'beta') {
    return 'border-[#B49A68]/60 bg-[#B49A68]/15 text-[#101D35]'
  }
  return 'border-[#A7B5C4]/60 bg-slate-100 text-slate-700'
}

function statusLabel(status: VersionStatus, lang: 'id' | 'en') {
  const map: Record<VersionStatus, { id: string; en: string }> = {
    current: { id: 'Rilis Terbaru', en: 'Current Release' },
    lts: { id: 'LTS Stabil', en: 'Current LTS' },
    beta: { id: 'Beta / Pratinjau', en: 'Beta Preview' },
    legacy: { id: 'Arsip / Legacy', en: 'Legacy Archive' },
  }
  return map[status]?.[lang] || status.toUpperCase()
}

export default function ReleasesPage() {
  const { i18n } = useTranslation()
  const lang = getCurrentLang(i18n.language)

  const { data: versions = [], isLoading } = useQuery({
    queryKey: ['public-versions'],
    queryFn: docsService.getPublicVersions,
  })

  return (
    <div className="bg-[#F6F7F5] text-[#101D35] min-h-[70vh]">
      {/* Header Banner — Compact & Dense */}
      <section
        className="relative overflow-hidden border-b border-[#A7B5C4]/40 py-7 sm:py-8"
        style={{ background: 'linear-gradient(135deg, #0B1528 0%, #101D35 55%, #162B47 100%)' }}
      >
        <div className="relative z-10 h-[3px] w-full bg-gradient-to-r from-[#B49A68] via-[#3C7892] to-transparent absolute top-0 left-0" />
        <div className="mx-auto max-w-7xl px-5">
          <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68] mb-1">
            {lang === 'en' ? 'VERSIONING & RELEASE NOTES' : 'VERSI RILIS & CATATAN PEMBARUAN'}
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl lg:text-[32px] font-medium leading-tight tracking-[-0.025em] text-[#F6F7F5]">
            {lang === 'en' ? 'IamJOS Product Releases' : 'Riwayat Versi & Rilis IamJOS'}
          </h1>
          <p className="mt-1.5 max-w-3xl text-xs sm:text-sm leading-relaxed tracking-[-0.015em] text-slate-200">
            {lang === 'en'
              ? 'Track official IamJOS releases, long-term support milestones, changelogs, and version-specific documentation.'
              : 'Pantau seluruh versi rilis resmi IamJOS, status dukungan jangka panjang (LTS), catatan pembaruan, serta tautan dokumentasi per versi.'}
          </p>
        </div>
      </section>

      {/* Release List */}
      <section className="mx-auto max-w-7xl px-5 py-8">
        {isLoading ? (
          <div className="py-16 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : versions.length === 0 ? (
          <div className="border border-[#A7B5C4]/45 bg-white p-10 text-center text-sm text-slate-700">
            {lang === 'en' ? 'No published releases yet.' : 'Belum ada versi rilis yang dipublikasikan.'}
          </div>
        ) : (
          <div className="space-y-4">
            {versions.map((ver) => {
              const summary = pickLocalized(lang, ver.summary_id, ver.summary_en)
              const changelog = pickLocalized(lang, ver.changelog_id, ver.changelog_en)
              return (
                <article
                  key={ver.id}
                  className="iamjos-card-premium bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#A7B5C4]/30 pb-5">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 border border-[#101D35] bg-[#101D35] px-2.5 py-0.5 font-mono text-xs font-bold text-[#F6F7F5]">
                          <Tag className="w-3.5 h-3.5 text-[#B49A68]" />
                          {ver.version}
                        </span>
                        <span
                          className={`border px-2.5 py-0.5 text-[11px] font-semibold tracking-[-0.015em] ${statusBadgeStyle(
                            ver.status,
                          )}`}
                        >
                          {statusLabel(ver.status, lang)}
                        </span>
                        {ver.is_default && (
                          <span className="border border-emerald-600/30 bg-emerald-600/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            {lang === 'en' ? 'Recommended' : 'Direkomendasikan'}
                          </span>
                        )}
                      </div>
                      <h2 className="font-serif text-2xl font-medium tracking-[-0.02em] text-[#101D35]">
                        {ver.label}
                      </h2>
                      {ver.released_at && (
                        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                          <Calendar className="w-3.5 h-3.5 text-[#3C7892]" />
                          {lang === 'en' ? 'Released:' : 'Tanggal Rilis:'}{' '}
                          {new Date(ver.released_at).toLocaleDateString(
                            lang === 'en' ? 'en-US' : 'id-ID',
                            { year: 'numeric', month: 'long', day: 'numeric' },
                          )}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <Link
                        to={`/docs/${ver.version}`}
                        className="inline-flex items-center gap-2 border border-[#101D35] bg-[#101D35] px-4 py-2.5 text-xs font-semibold tracking-[-0.015em] text-[#F6F7F5] hover:bg-[#3C7892] hover:border-[#3C7892] transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'en' ? `Read ${ver.version} Docs` : `Buka Dokumentasi ${ver.version}`}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      {ver.upgrade_guide_url && (
                        <Link
                          to={ver.upgrade_guide_url}
                          className="inline-flex items-center gap-1.5 border border-[#A7B5C4] bg-white px-4 py-2.5 text-xs font-semibold tracking-[-0.015em] text-[#101D35] hover:border-[#101D35] transition-colors"
                        >
                          {lang === 'en' ? 'Upgrade Guide' : 'Panduan Upgrade'}
                        </Link>
                      )}
                    </div>
                  </div>

                  {summary && (
                    <p className="mt-5 text-sm sm:text-base leading-relaxed tracking-[-0.015em] text-slate-700">
                      {summary}
                    </p>
                  )}

                  {changelog && (
                    <div
                      className="iamjos-prose mt-5 border-t border-[#A7B5C4]/25 pt-5"
                      dangerouslySetInnerHTML={{ __html: changelog }}
                    />
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
