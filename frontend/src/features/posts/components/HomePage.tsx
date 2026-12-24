import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Layers,
  Loader2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Workflow,
} from 'lucide-react'
import { publicApiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import { useHomepageConfig } from '@/features/homepage/hooks/useHomepage'
import { HeroSection } from '@/features/homepage/components/HeroSection'
import { NewsLayoutRenderer } from '@/features/posts/components/NewsLayoutRenderer'
import { BlockRenderer } from '@/features/page-builder/components/BlockRenderer'
import type { PageBuilderBlock } from '@/features/page-builder/types'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'
import { useScrollReveal } from '@/shared/hooks/useScrollReveal'
import { getCurrentLang, pickLocalized } from '@/i18n'
import { getPublicPostPath } from '@/shared/utils/mediaUrl'
import type { CapabilityStatus, FaqItem, NewsLayoutMode, PostData } from '@/shared/types'

function statusBadgeClasses(status: CapabilityStatus) {
  if (status === 'Verified (CMS Layer)') {
    return 'border-[#3C7892]/40 bg-[#3C7892]/10 text-[#101D35]'
  }
  if (status === 'Engine Scope (Pending Verification)') {
    return 'border-[#B49A68]/50 bg-[#B49A68]/10 text-[#101D35]'
  }
  return 'border-[#A7B5C4]/60 bg-white text-slate-700'
}

const ARCH_ICONS = [ShieldCheck, Layers, Workflow]
const ECOSYSTEM_BORDERS = ['border-[#101D35]', 'border-[#3C7892]', 'border-[#B49A68]']

export default function HomePage() {
  const { t, i18n } = useTranslation()
  const lang = getCurrentLang(i18n.language)
  const pageContainerRef = useRef<HTMLDivElement | null>(null)

  const { data: homepageConfig, isLoading: isHomepageLoading } = useHomepageConfig()

  const { data: posts } = useQuery({
    queryKey: ['public-home-posts'],
    queryFn: () =>
      publicApiClient
        .get<{ success: boolean; data: { data: PostData[] } }>(ENDPOINTS.PUBLIC.POSTS, {
          params: { per_page: 12 },
        })
        .then((res) => res.data.data)
        .catch(() => ({ data: [] as PostData[] })),
  })

  const { data: faqs } = useQuery({
    queryKey: ['public-faqs'],
    queryFn: () =>
      publicApiClient
        .get<{ success: boolean; data: FaqItem[] }>(ENDPOINTS.PUBLIC.FAQS)
        .then((res) => res.data.data)
        .catch(() => [] as FaqItem[]),
  })

  const sections =
    homepageConfig?.sections_config?.[lang] ?? homepageConfig?.sections_config?.id ?? null
  const visibility = homepageConfig?.sections_config?.visibility
  const frontpageNewsLayout: NewsLayoutMode =
    homepageConfig?.sections_config?.layout?.frontpage_news_layout || 'editorial_magazine'

  const allPosts = posts?.data ?? []
  const editorialPosts = allPosts.filter((p) => p.type === 'blog' || p.type === 'news')
  const eventPosts = allPosts.filter((p) => p.type === 'event')

  const promoData = sections?.promo ?? {
    badge: lang === 'en' ? 'Institutional Program' : 'Program Khusus',
    period_label: lang === 'en' ? 'Open for 2026–2027 Cohort' : 'Terbuka untuk Periode 2026–2027',
    title:
      lang === 'en'
        ? 'IamJOS v1.1 LTS Multi-Journal Migration & Onboarding Program'
        : 'Program Migrasi & Pendampingan Infrastruktur Multi-Jurnal IamJOS v1.1 LTS',
    description:
      lang === 'en'
        ? 'Dedicated technical onboarding, OJS SQL migration assistance, and editorial workflow governance setup for universities and research publishers.'
        : 'Pendampingan teknis implementasi, migrasi data OJS SQL, dan penataan tata kelola alur editorial untuk universitas dan lembaga riset.',
    cta_label: lang === 'en' ? 'Apply for Program' : 'Ajukan Program',
    cta_url: '#demonstration',
    image_id: null,
    image_url: null,
  }

  const agendaData = sections?.agenda ?? {
    eyebrow: lang === 'en' ? 'UPCOMING AGENDA' : 'AGENDA & KEGIATAN MENDATANG',
    title: lang === 'en' ? 'Workshops, Clinics & Briefings' : 'Lokakarya, Klinik Editorial & Sesi Pengenalan',
    subtitle:
      lang === 'en'
        ? 'Join structured institutional sessions covering architecture, metadata discipline, and editorial operations.'
        : 'Ikuti sesi terarah seputar arsitektur sistem, disiplin metadata ilmiah, dan tata kelola kantor editorial.',
    cta_text: lang === 'en' ? 'View all events →' : 'Lihat semua agenda →',
  }

  const isVisible = (key: keyof NonNullable<typeof visibility>) =>
    visibility ? visibility[key] !== false : true

  useScrollReveal(pageContainerRef, [
    lang,
    homepageConfig?.updated_at,
    allPosts.length,
    faqs?.length,
    frontpageNewsLayout,
  ])

  const defaultRole = sections?.demo?.roles?.[0] ?? ''
  const [demoForm, setDemoForm] = useState({
    name: '',
    institution: '',
    role: defaultRole,
    email: '',
    notes: '',
  })
  const [submittedName, setSubmittedName] = useState<{ name: string; institution: string } | null>(
    null,
  )
  const [openFaqId, setOpenFaqId] = useState<number | null>(null)

  useEffect(() => {
    if (faqs && faqs.length > 0 && openFaqId === null) {
      setOpenFaqId(faqs[0].id)
    }
  }, [faqs, openFaqId])

  useEffect(() => {
    const roles = sections?.demo?.roles ?? []
    if (roles.length > 0 && !roles.includes(demoForm.role)) {
      setDemoForm((prev) => ({ ...prev, role: roles[0] }))
    }
  }, [sections?.demo?.roles, demoForm.role])

  const demoMutation = useMutation({
    mutationFn: (payload: typeof demoForm) =>
      publicApiClient
        .post(ENDPOINTS.PUBLIC.DEMO_REQUESTS, payload)
        .then((res) => res.data),
    onSuccess: () => {
      setSubmittedName({ name: demoForm.name, institution: demoForm.institution })
      setDemoForm({
        name: '',
        institution: '',
        role: defaultRole,
        email: '',
        notes: '',
      })
    },
  })

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!demoForm.name.trim() || !demoForm.institution.trim() || !demoForm.email.trim()) {
      return
    }
    demoMutation.mutate(demoForm)
  }

  if (isHomepageLoading && !homepageConfig) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#F6F7F5]">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  // Hybrid Override: If Page Builder layout has blocks, render Page Builder blocks exclusively
  const builderBlocks = homepageConfig?.builder_layout?.blocks as PageBuilderBlock[] | undefined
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
    <div ref={pageContainerRef} className="bg-[#F6F7F5] text-[#101D35]">
      {/* 1. HERO / BRAND STATEMENT */}
      {isVisible('hero') && <HeroSection config={homepageConfig} lang={lang} />}

      {/* 1B. DYNAMIC SPOTLIGHT: PROMO BANNER + NEWS/BLOG (10 LAYOUTS) + UPCOMING AGENDA */}
      {(isVisible('promo') || isVisible('publications') || isVisible('agenda')) && (
        <section className="border-b border-[#A7B5C4]/40 bg-[#F6F7F5] py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-5 space-y-14">
            {/* A. Prominent Promo / Highlight Banner */}
            {isVisible('promo') && promoData.title && (
              <div className="iamjos-reveal-slide relative overflow-hidden border border-[#B49A68]/50 bg-[#101D35] text-[#F6F7F5] shadow-[0_14px_34px_-12px_rgba(16,29,53,0.32)]">
                <div className="absolute top-0 left-0 h-[3px] w-full bg-gradient-to-r from-[#B49A68] via-[#3C7892] to-transparent" />
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  {(promoData.image_id || promoData.image_url) && (
                    <div className="lg:col-span-4 h-48 lg:h-auto overflow-hidden bg-[#0B1528]">
                      <img
                        src={
                          promoData.image_id && promoData.image_id > 0
                            ? `/api/media/${promoData.image_id}/file`
                            : promoData.image_url || ''
                        }
                        alt={promoData.title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  )}
                  <div
                    className={`${
                      promoData.image_id || promoData.image_url ? 'lg:col-span-8' : 'lg:col-span-12'
                    } flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 sm:p-8`}
                  >
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {promoData.badge && (
                          <span className="inline-flex items-center gap-1 bg-[#B49A68] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[-0.015em] text-[#101D35]">
                            <Sparkles className="w-3 h-3" />
                            {promoData.badge}
                          </span>
                        )}
                        {promoData.period_label && (
                          <span className="text-xs font-semibold tracking-[-0.015em] text-[#B49A68]">
                            {promoData.period_label}
                          </span>
                        )}
                      </div>
                      <h2 className="font-serif text-xl sm:text-2xl font-medium leading-snug tracking-[-0.02em] text-[#F6F7F5]">
                        {promoData.title}
                      </h2>
                      {promoData.description && (
                        <p className="text-xs sm:text-sm leading-relaxed text-slate-200 max-w-3xl">
                          {promoData.description}
                        </p>
                      )}
                    </div>

                    {promoData.cta_label && (
                      <a
                        href={promoData.cta_url || '#demonstration'}
                        className="shrink-0 inline-flex items-center justify-center gap-2 border border-[#F6F7F5] bg-[#F6F7F5] px-5 py-2.5 text-xs font-bold uppercase tracking-[-0.015em] text-[#101D35] hover:border-[#B49A68] hover:bg-[#B49A68] transition-colors self-start md:self-center whitespace-nowrap"
                      >
                        <span>{promoData.cta_label}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* B. Dynamic News & Blog Showcase (Powered by 10 Admin-Selectable Layouts) */}
            {isVisible('publications') && editorialPosts.length > 0 && (
              <div>
                {frontpageNewsLayout !== 'split_screen' && (
                  <div className="flex flex-wrap items-end justify-between gap-4 mb-7 iamjos-reveal-slide">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-1">
                        {sections?.publications?.eyebrow ||
                          (lang === 'en' ? 'NEWS & EDITORIAL INSIGHTS' : 'BERITA & WAWASAN EDITORIAL')}
                      </p>
                      <h2 className="font-serif text-3xl font-medium leading-tight tracking-[-0.02em] text-[#101D35]">
                        {sections?.publications?.title ||
                          (lang === 'en' ? 'Latest Notes & Announcements' : 'Catatan & Pembaruan Terbaru')}
                      </h2>
                    </div>
                    <div className="flex items-center gap-4 text-xs sm:text-sm font-semibold">
                      <Link
                        to="/news"
                        className="text-slate-700 hover:text-[#3C7892] transition-colors whitespace-nowrap"
                      >
                        {lang === 'en' ? 'All News' : 'Semua Berita'}
                      </Link>
                      <span className="text-[#A7B5C4]">·</span>
                      <Link
                        to="/blog"
                        className="inline-flex items-center gap-1 text-[#3C7892] hover:text-[#101D35] transition-colors whitespace-nowrap"
                      >
                        <span>{sections?.publications?.cta_text || t('posts.readMore')}</span>
                      </Link>
                    </div>
                  </div>
                )}

                <NewsLayoutRenderer
                  posts={frontpageNewsLayout === 'magazine_discovery' ? allPosts : editorialPosts}
                  layout={frontpageNewsLayout}
                  lang={lang}
                  sectionEyebrow={sections?.publications?.eyebrow}
                  sectionTitle={sections?.publications?.title}
                  viewAllUrl="/blog"
                  viewAllLabel={sections?.publications?.cta_text}
                />
              </div>
            )}

            {/* C. Upcoming Agenda / Events Spotlight */}
            {isVisible('agenda') && eventPosts.length > 0 && (
              <div className="border-t border-[#A7B5C4]/40 pt-10">
                <div className="flex flex-wrap items-end justify-between gap-4 mb-7 iamjos-reveal-slide">
                  <div className="max-w-2xl">
                    <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-1">
                      {agendaData.eyebrow}
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl font-medium leading-tight tracking-[-0.02em] text-[#101D35]">
                      {agendaData.title}
                    </h2>
                    {agendaData.subtitle && (
                      <p className="text-xs sm:text-sm text-slate-700 mt-1">{agendaData.subtitle}</p>
                    )}
                  </div>
                  <Link
                    to="/events"
                    className="text-sm font-semibold text-[#3C7892] hover:text-[#101D35] transition-colors whitespace-nowrap"
                  >
                    {agendaData.cta_text}
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {eventPosts.slice(0, 4).map((ev, idx) => {
                    const dtObj = new Date(ev.event_start_date || ev.published_at || ev.created_at)
                    const day = Number.isNaN(dtObj.getTime())
                      ? '--'
                      : String(dtObj.getDate()).padStart(2, '0')
                    const month = Number.isNaN(dtObj.getTime())
                      ? 'TBD'
                      : new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'id-ID', {
                          month: 'short',
                        })
                          .format(dtObj)
                          .toUpperCase()
                    const year = Number.isNaN(dtObj.getTime()) ? '' : String(dtObj.getFullYear())

                    return (
                      <Link
                        key={ev.id}
                        to={getPublicPostPath(ev.type, ev.slug)}
                        className="group iamjos-card-premium iamjos-reveal flex items-stretch gap-4 bg-white p-5"
                        style={{ transitionDelay: `${idx * 75}ms` }}
                      >
                        <div className="w-16 shrink-0 border border-[#101D35] bg-[#101D35] text-[#F6F7F5] flex flex-col items-center justify-center py-2 leading-none">
                          <span className="font-serif text-2xl font-semibold tabular-nums">{day}</span>
                          <span className="text-[10px] font-bold uppercase text-[#B49A68] mt-1">
                            {month}
                          </span>
                          {year && <span className="text-[10px] text-slate-300 mt-0.5">{year}</span>}
                        </div>

                        <div className="min-w-0 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-1">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {lang === 'en' ? 'Event' : 'Agenda'}
                              </span>
                              {ev.event_location && (
                                <span className="inline-flex items-center gap-1 text-slate-600 font-medium normal-case truncate">
                                  · <MapPin className="w-3 h-3 text-[#B49A68] shrink-0" />
                                  <span className="truncate">{ev.event_location}</span>
                                </span>
                              )}
                            </div>
                            <h3 className="font-serif text-lg font-medium leading-snug text-[#101D35] group-hover:text-[#3C7892] transition-colors line-clamp-2 mb-1.5">
                              {ev.title}
                            </h3>
                            {(ev.excerpt || ev.meta_description) && (
                              <p className="text-xs text-slate-700 line-clamp-2">
                                {ev.excerpt || ev.meta_description}
                              </p>
                            )}
                          </div>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. ABOUT */}
      {isVisible('about') && sections?.about && (
        <section id="about" className="border-b border-[#A7B5C4]/40 bg-white py-20">
          <div className="mx-auto max-w-7xl px-5">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4 iamjos-reveal-slide">
                {sections.about.eyebrow && (
                  <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-2">
                    {sections.about.eyebrow}
                  </p>
                )}
                <h2 className="font-serif text-3xl font-medium leading-tight tracking-[-0.02em] text-[#101D35]">
                  {sections.about.title}
                </h2>
              </div>
              <div
                className="lg:col-span-8 space-y-5 text-base leading-relaxed tracking-[-0.015em] text-slate-700 iamjos-reveal"
                style={{ transitionDelay: '90ms' }}
              >
                {sections.about.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. THE PUBLISHING CHALLENGES */}
      {isVisible('challenges') && sections?.challenges && (
        <section className="border-b border-[#A7B5C4]/40 py-20">
          <div className="mx-auto max-w-7xl px-5">
            <div className="mb-12 max-w-4xl iamjos-reveal-slide">
              {sections.challenges.eyebrow && (
                <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-2">
                  {sections.challenges.eyebrow}
                </p>
              )}
              <h2 className="font-serif text-3xl font-medium leading-tight tracking-[-0.02em] text-[#101D35]">
                {sections.challenges.title}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {sections.challenges.items.map((item, idx) => (
                <div
                  key={`${item.num}-${idx}`}
                  className="iamjos-card-premium iamjos-reveal bg-white p-6"
                  style={{ transitionDelay: `${idx * 70}ms` }}
                >
                  <div className="flex items-start gap-3 mb-3 min-w-0">
                    <span className="iamjos-card-badge inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#3C7892]/40 bg-[#3C7892]/10 font-serif text-sm font-semibold tabular-nums text-[#3C7892]">
                      {item.num}
                    </span>
                    <h3 className="text-base font-semibold leading-snug tracking-[-0.02em] text-[#101D35] pt-0.5 min-w-0">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed tracking-[-0.015em] text-slate-700">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. PLATFORM CAPABILITIES */}
      {isVisible('capabilities') && sections?.capabilities && (
        <section id="capabilities" className="border-b border-[#A7B5C4]/40 bg-white py-20">
          <div className="mx-auto max-w-7xl px-5">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
              <div className="max-w-4xl iamjos-reveal-slide">
                {sections.capabilities.eyebrow && (
                  <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-2">
                    {sections.capabilities.eyebrow}
                  </p>
                )}
                <h2 className="font-serif text-3xl font-medium leading-tight tracking-[-0.02em] text-[#101D35]">
                  {sections.capabilities.title}
                </h2>
              </div>
              {sections.capabilities.note && (
                <p
                  className="max-w-md text-xs leading-relaxed tracking-[-0.015em] text-slate-600 border-l-2 border-[#B49A68] pl-3 iamjos-reveal"
                  style={{ transitionDelay: '100ms' }}
                >
                  {sections.capabilities.note}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {sections.capabilities.items.map((cap, idx) => (
                <div
                  key={`${cap.code}-${idx}`}
                  className="iamjos-card-premium iamjos-reveal flex flex-col justify-between bg-[#F6F7F5]/65 p-6"
                  style={{ transitionDelay: `${(idx % 4) * 65}ms` }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3 min-w-0">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span className="iamjos-card-badge inline-flex h-7 px-2 shrink-0 items-center justify-center border border-[#3C7892]/40 bg-[#3C7892]/10 text-[11px] font-bold tabular-nums tracking-[-0.015em] text-[#3C7892]">
                          {cap.code}
                        </span>
                        <h3
                          className="text-base font-semibold tracking-[-0.02em] text-[#101D35] whitespace-nowrap truncate"
                          title={cap.title}
                        >
                          {cap.title}
                        </h3>
                      </div>
                      <span
                        className={`border px-2.5 py-0.5 text-[11px] font-semibold tracking-[-0.015em] whitespace-nowrap shrink-0 ${statusBadgeClasses(
                          cap.status,
                        )}`}
                        title={cap.status}
                      >
                        {cap.status}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed tracking-[-0.015em] text-slate-700">
                      {cap.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. TECHNOLOGY & ARCHITECTURE */}
      {isVisible('architecture') && sections?.architecture && (
        <section id="architecture" className="border-b border-[#A7B5C4]/40 py-20">
          <div className="mx-auto max-w-7xl px-5">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6 iamjos-reveal-slide">
                {sections.architecture.eyebrow && (
                  <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-2">
                    {sections.architecture.eyebrow}
                  </p>
                )}
                <h2 className="font-serif text-3xl font-medium leading-tight tracking-[-0.02em] text-[#101D35] mb-5">
                  {sections.architecture.title}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed tracking-[-0.015em] text-slate-700 mb-6">
                  {sections.architecture.description}
                </p>
                <ul className="space-y-4">
                  {sections.architecture.pillars.map((pillar, idx) => {
                    const Icon = ARCH_ICONS[idx % ARCH_ICONS.length]
                    return (
                      <li key={idx} className="flex items-start gap-3">
                        <Icon className="w-5 h-5 text-[#3C7892] shrink-0 mt-0.5" />
                        <div>
                          <h3 className="text-sm font-semibold text-[#101D35]">{pillar.title}</h3>
                          <p className="text-sm text-slate-700">{pillar.body}</p>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>

              {/* Conceptual System Separation */}
              <div className="lg:col-span-6 iamjos-card-premium iamjos-reveal bg-white p-6 sm:p-8">
                {sections.architecture.diagram_title && (
                  <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600 mb-4">
                    {sections.architecture.diagram_title}
                  </p>
                )}
                <div className="space-y-3 text-sm">
                  {sections.architecture.layers.map((layer, idx) => (
                    <div key={idx} className="space-y-3">
                      <div
                        className={
                          layer.style === 'dark'
                            ? 'border border-[#101D35] bg-[#101D35] p-4 text-[#F6F7F5]'
                            : layer.style === 'accent'
                              ? 'border border-[#3C7892] bg-[#F6F7F5] p-4 text-[#101D35]'
                              : 'border border-dashed border-[#A7B5C4] bg-white p-4 text-[#101D35]'
                        }
                      >
                        <span
                          className={`text-[10px] font-bold uppercase tracking-[-0.015em] block ${
                            layer.style === 'dark'
                              ? 'text-[#B49A68]'
                              : layer.style === 'accent'
                                ? 'text-[#3C7892]'
                                : 'text-slate-600'
                          }`}
                        >
                          {layer.badge}
                        </span>
                        <span
                          className={
                            layer.style === 'dashed'
                              ? 'font-medium text-slate-700'
                              : 'font-semibold'
                          }
                        >
                          {layer.items}
                        </span>
                      </div>
                      {layer.connector && (
                        <div
                          className={`flex justify-center text-xs font-semibold ${
                            idx === 0 ? 'text-[#3C7892]' : 'text-slate-600'
                          }`}
                        >
                          {layer.connector}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. SCHOLARLY PUBLISHING ECOSYSTEM */}
      {isVisible('ecosystem') && sections?.ecosystem && (
        <section id="ecosystem" className="border-b border-[#A7B5C4]/40 bg-white py-20">
          <div className="mx-auto max-w-7xl px-5">
            <div className="mb-12 max-w-4xl iamjos-reveal-slide">
              {sections.ecosystem.eyebrow && (
                <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-2">
                  {sections.ecosystem.eyebrow}
                </p>
              )}
              <h2 className="font-serif text-3xl font-medium leading-tight tracking-[-0.02em] text-[#101D35]">
                {sections.ecosystem.title}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {sections.ecosystem.cards.map((card, idx) => (
                <div
                  key={idx}
                  className={`iamjos-card-premium iamjos-reveal bg-white p-6 border-t-2 ${ECOSYSTEM_BORDERS[idx % ECOSYSTEM_BORDERS.length]}`}
                  style={{ transitionDelay: `${idx * 75}ms` }}
                >
                  <h3 className="text-base font-semibold text-[#101D35] mb-2">{card.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-700">{card.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. WHY IAMJOS + FAQS */}
      {(isVisible('why') || isVisible('faq')) && (
        <section className="border-b border-[#A7B5C4]/40 py-20">
          <div className="mx-auto max-w-7xl px-5">
            {isVisible('why') && sections?.why && (
              <>
                <div className="mb-12 max-w-4xl iamjos-reveal-slide">
                  {sections.why.eyebrow && (
                    <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-2">
                      {sections.why.eyebrow}
                    </p>
                  )}
                  <h2 className="font-serif text-3xl font-medium leading-tight tracking-[-0.02em] text-[#101D35]">
                    {sections.why.title}
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3 mb-16">
                  {sections.why.cards.map((card, idx) => (
                    <div
                      key={idx}
                      className="iamjos-card-premium iamjos-reveal bg-white p-6"
                      style={{ transitionDelay: `${idx * 75}ms` }}
                    >
                      <h3 className="text-base font-semibold text-[#101D35] mb-2">{card.title}</h3>
                      <p className="text-sm leading-relaxed text-slate-700">{card.body}</p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Dynamic FAQs — 2 Columns (30:70) Sticky Intro + Single-Open Vertical Accordion */}
            {isVisible('faq') && faqs && faqs.length > 0 && (
              <div className="border-t border-[#A7B5C4]/40 pt-14 mt-14">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-[30%_1fr] lg:items-start">
                  {/* Left Column (30%): Sticky Editorial Intro */}
                  <div className="lg:sticky lg:top-24 space-y-3 iamjos-reveal-slide">
                    <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892]">
                      {lang === 'en' ? 'FAQ / GENERAL INFORMATION' : 'FAQ / INFORMASI UMUM'}
                    </p>
                    <h3 className="font-serif text-2xl sm:text-3xl font-medium leading-tight tracking-[-0.02em] text-[#101D35]">
                      {sections?.faq?.title || 'FAQ'}
                    </h3>
                    <p className="text-sm leading-relaxed tracking-[-0.015em] text-slate-700">
                      {lang === 'en'
                        ? 'Key answers regarding architecture, editorial governance, and institutional implementation.'
                        : 'Ringkasan jawaban mengenai arsitektur, tata kelola editorial, dan implementasi untuk institusi akademik.'}
                    </p>
                    <div className="pt-1">
                      <a
                        href="#demonstration"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-[-0.015em] text-[#3C7892] hover:text-[#101D35] transition-colors"
                      >
                        <span>
                          {lang === 'en' ? 'Ask a Question / Demo' : 'Ajukan Pertanyaan / Demo'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    </div>
                  </div>

                  {/* Right Column (70%): Vertical Accordion */}
                  <div className="space-y-3">
                    {faqs.map((faq, idx) => {
                      const isOpen = openFaqId === faq.id
                      const num = String(idx + 1).padStart(2, '0')
                      const panelId = `faq-panel-${faq.id}`
                      return (
                        <div
                          key={faq.id}
                          className="iamjos-reveal"
                          style={{ transitionDelay: `${(idx % 5) * 55}ms` }}
                        >
                          <div
                            className={`border bg-white transition-[border-color,box-shadow] duration-200 ${
                              isOpen
                                ? 'border-[#3C7892] shadow-[0_12px_28px_-10px_rgba(16,29,53,0.12)]'
                                : 'border-[#A7B5C4]/45 shadow-[0_2px_10px_rgba(16,29,53,0.03)] hover:border-[#3C7892]/60'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                              aria-expanded={isOpen}
                              aria-controls={panelId}
                              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F6F7F5]/60"
                            >
                              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                <span
                                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center border font-serif text-xs font-semibold tabular-nums transition-colors duration-200 ${
                                    isOpen
                                      ? 'border-[#101D35] bg-[#101D35] text-[#F6F7F5]'
                                      : 'border-[#3C7892]/40 bg-[#3C7892]/10 text-[#3C7892]'
                                  }`}
                                >
                                  {num}
                                </span>
                                <span className="text-sm sm:text-base font-semibold leading-snug tracking-[-0.02em] text-[#101D35]">
                                  {pickLocalized(lang, faq.question, faq.question_en)}
                                </span>
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 shrink-0 text-[#3C7892] transition-transform duration-300 ${
                                  isOpen ? 'rotate-180 text-[#101D35]' : ''
                                }`}
                              />
                            </button>

                            <div
                              id={panelId}
                              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                              }`}
                            >
                              <div className="overflow-hidden">
                                <div className="border-t border-[#A7B5C4]/25 px-5 py-4 pl-[3.75rem] text-sm leading-relaxed tracking-[-0.015em] text-slate-700">
                                  {pickLocalized(lang, faq.answer, faq.answer_en)}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 8. PRODUCT DEMONSTRATION / CONTACT */}
      {isVisible('demo') && sections?.demo && (
        <section id="demonstration" className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-5">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5 iamjos-reveal-slide">
                {sections.demo.eyebrow && (
                  <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-2">
                    {sections.demo.eyebrow}
                  </p>
                )}
                <h2 className="font-serif text-3xl font-medium leading-tight tracking-[-0.02em] text-[#101D35] mb-4">
                  {sections.demo.title}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed tracking-[-0.015em] text-slate-700 mb-6">
                  {sections.demo.description}
                </p>
                <div className="border-t border-[#A7B5C4]/40 pt-5 text-sm text-slate-700 space-y-2">
                  {sections.demo.audience_text && (
                    <p>
                      <strong className="text-[#101D35]">{sections.demo.audience_label}</strong>{' '}
                      {sections.demo.audience_text}
                    </p>
                  )}
                  {sections.demo.scope_text && (
                    <p>
                      <strong className="text-[#101D35]">{sections.demo.scope_label}</strong>{' '}
                      {sections.demo.scope_text}
                    </p>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7">
                {submittedName ? (
                  <div className="iamjos-card-premium bg-[#F6F7F5] p-8">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-6 h-6 text-[#3C7892] shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-lg font-semibold text-[#101D35] mb-1">
                          {sections.demo.success_title}
                        </h3>
                        <p className="text-sm leading-relaxed text-slate-700 mb-4">
                          {t('demo.thankYouPrefix')}{' '}
                          <span className="font-semibold">{submittedName.name}</span> (
                          {submittedName.institution}). {t('demo.thankYouSuffix')}
                        </p>
                        <button
                          type="button"
                          onClick={() => setSubmittedName(null)}
                          className="text-xs font-semibold uppercase tracking-[-0.015em] text-[#3C7892] hover:text-[#101D35]"
                        >
                          {t('demo.submitAnother')}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleDemoSubmit}
                    className="iamjos-card-premium iamjos-reveal bg-[#F6F7F5] p-6 sm:p-8 space-y-5"
                  >
                    {demoMutation.isError && (
                      <div className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {t('demo.submitError')}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="demo-name"
                          className="block text-xs font-bold uppercase tracking-[-0.015em] text-slate-700 mb-1.5"
                        >
                          {t('demo.fullName')}
                        </label>
                        <input
                          id="demo-name"
                          type="text"
                          required
                          value={demoForm.name}
                          onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
                          placeholder={t('demo.fullNamePlaceholder')}
                          className="w-full border border-[#A7B5C4] bg-white px-3.5 py-2.5 text-sm text-[#101D35] focus:border-[#3C7892] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="demo-institution"
                          className="block text-xs font-bold uppercase tracking-[-0.015em] text-slate-700 mb-1.5"
                        >
                          {t('demo.institution')}
                        </label>
                        <input
                          id="demo-institution"
                          type="text"
                          required
                          value={demoForm.institution}
                          onChange={(e) =>
                            setDemoForm({ ...demoForm, institution: e.target.value })
                          }
                          placeholder={t('demo.institutionPlaceholder')}
                          className="w-full border border-[#A7B5C4] bg-white px-3.5 py-2.5 text-sm text-[#101D35] focus:border-[#3C7892] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="demo-role"
                          className="block text-xs font-bold uppercase tracking-[-0.015em] text-slate-700 mb-1.5"
                        >
                          {t('demo.role')}
                        </label>
                        <select
                          id="demo-role"
                          value={demoForm.role}
                          onChange={(e) => setDemoForm({ ...demoForm, role: e.target.value })}
                          className="w-full border border-[#A7B5C4] bg-white px-3.5 py-2.5 text-sm text-[#101D35] focus:border-[#3C7892] focus:outline-none"
                        >
                          {(sections.demo.roles ?? []).map((roleOption) => (
                            <option key={roleOption} value={roleOption}>
                              {roleOption}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="demo-email"
                          className="block text-xs font-bold uppercase tracking-[-0.015em] text-slate-700 mb-1.5"
                        >
                          {t('demo.email')}
                        </label>
                        <input
                          id="demo-email"
                          type="email"
                          required
                          value={demoForm.email}
                          onChange={(e) => setDemoForm({ ...demoForm, email: e.target.value })}
                          placeholder={t('demo.emailPlaceholder')}
                          className="w-full border border-[#A7B5C4] bg-white px-3.5 py-2.5 text-sm text-[#101D35] focus:border-[#3C7892] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="demo-notes"
                        className="block text-xs font-bold uppercase tracking-[-0.015em] text-slate-700 mb-1.5"
                      >
                        {t('demo.notes')}
                      </label>
                      <textarea
                        id="demo-notes"
                        rows={3}
                        value={demoForm.notes}
                        onChange={(e) => setDemoForm({ ...demoForm, notes: e.target.value })}
                        placeholder={t('demo.notesPlaceholder')}
                        className="w-full border border-[#A7B5C4] bg-white px-3.5 py-2.5 text-sm text-[#101D35] focus:border-[#3C7892] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={demoMutation.isPending}
                      className="inline-flex items-center gap-2 border border-[#101D35] bg-[#101D35] px-6 py-3 text-sm font-semibold tracking-[-0.015em] text-[#F6F7F5] hover:bg-[#3C7892] hover:border-[#3C7892] transition-colors disabled:opacity-60"
                    >
                      {demoMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{t('demo.submitting')}</span>
                        </>
                      ) : (
                        <>
                          <span>{sections.demo.submit_label}</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
