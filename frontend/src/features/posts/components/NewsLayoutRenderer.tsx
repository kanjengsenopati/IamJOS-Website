import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, MapPin } from 'lucide-react'
import type { AppLang } from '@/i18n'
import {
  DEFAULT_POST_THUMBNAILS,
  getPostThumbnailUrl,
  getPublicPostPath,
} from '@/shared/utils/mediaUrl'
import type { NewsLayoutMode, PostData, PostType } from '@/shared/types'

export const NEWS_LAYOUT_OPTIONS: {
  id: NewsLayoutMode
  label: string
  hint: string
}[] = [
  { id: 'editorial_magazine', label: 'Editorial Magazine Layout', hint: '1 utama besar + daftar samping' },
  { id: 'responsive_grid', label: 'Responsive Blog Grid', hint: 'Grid 3 kolom proporsional' },
  { id: 'asymmetric_grid', label: 'Asymmetric Card Grid', hint: 'Bento 8:4 / 4:8 dinamis' },
  { id: 'masonry_grid', label: 'Masonry Article Grid', hint: 'Kolom tinggi bervariasi' },
  { id: 'horizontal_list', label: 'Horizontal Article List', hint: 'Thumbnail kiri 42% + konten kanan' },
  { id: 'featured_hero', label: 'Featured Article Hero', hint: 'Banner hero artikel #1 + 3 kartu' },
  { id: 'minimalist_archive', label: 'Minimalist Blog Archive', hint: 'Indeks editorial ringkas & bersih' },
  { id: 'card_based', label: 'Card-Based Content Layout', hint: 'Kartu beraksen atas & tag topik' },
  { id: 'split_screen', label: 'Split Screen Editorial Layout', hint: 'Panel kiri sticky + arus artikel kanan' },
  { id: 'magazine_discovery', label: 'Magazine-Style Content Discovery', hint: 'Tab filter topik + grid penemuan' },
]

interface NewsLayoutRendererProps {
  posts: PostData[]
  layout?: NewsLayoutMode
  lang: AppLang
  sectionTitle?: string
  sectionEyebrow?: string
  viewAllUrl?: string
  viewAllLabel?: string
}

function formatPostDate(post: PostData, lang: AppLang): string | null {
  const raw = post.type === 'event' ? post.event_start_date || post.published_at : post.published_at || post.created_at
  if (!raw) return null
  try {
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(raw))
  } catch {
    return null
  }
}

function typeLabel(type: PostType, lang: AppLang): string {
  if (type === 'news') return lang === 'en' ? 'News' : 'Berita'
  if (type === 'event') return lang === 'en' ? 'Event' : 'Agenda'
  return 'Blog'
}

function ctaLabel(type: PostType, lang: AppLang): string {
  if (type === 'news') return lang === 'en' ? 'Read News' : 'Baca Berita'
  if (type === 'event') return lang === 'en' ? 'View Event' : 'Lihat Agenda'
  return lang === 'en' ? 'Read Article' : 'Baca Artikel'
}

function PostThumb({
  post,
  className = 'h-48 w-full',
}: {
  post: PostData
  className?: string
}) {
  const src = getPostThumbnailUrl(post.featured_image, post.type, '800')
  const fallback = DEFAULT_POST_THUMBNAILS[post.type]
  return (
    <img
      src={src}
      alt={post.title}
      onError={(e) => {
        const el = e.currentTarget
        if (!el.dataset.fb) {
          el.dataset.fb = '1'
          el.src = fallback
        }
      }}
      className={`${className} object-cover transition-transform duration-500 ease-out group-hover:scale-105`}
      loading="lazy"
    />
  )
}

export function NewsLayoutRenderer({
  posts,
  layout = 'editorial_magazine',
  lang,
  sectionTitle,
  sectionEyebrow,
  viewAllUrl = '/blog',
  viewAllLabel,
}: NewsLayoutRendererProps) {
  const [discoveryFilter, setDiscoveryFilter] = useState<'all' | PostType>('all')

  const filteredDiscoveryPosts = useMemo(() => {
    if (discoveryFilter === 'all') return posts
    return posts.filter((p) => p.type === discoveryFilter)
  }, [posts, discoveryFilter])

  if (!posts || posts.length === 0) return null

  // 1. EDITORIAL MAGAZINE LAYOUT (Featured Left 7-col + Compact Right Stack 5-col)
  if (layout === 'editorial_magazine') {
    const [lead, ...rest] = posts
    const leadDate = formatPostDate(lead, lang)
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Link
          to={getPublicPostPath(lead.type, lead.slug)}
          className="group lg:col-span-7 iamjos-card-premium iamjos-reveal flex flex-col bg-white overflow-hidden"
        >
          <div className="relative h-64 sm:h-80 overflow-hidden bg-[#101D35]">
            <PostThumb post={lead} className="h-full w-full" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1528]/70 via-[#0B1528]/15 to-transparent" />
            <span className="absolute top-4 left-4 bg-[#101D35]/90 border border-[#B49A68]/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[-0.015em] text-[#B49A68]">
              {typeLabel(lead.type, lang)}
            </span>
          </div>
          <div className="flex flex-1 flex-col justify-between p-6">
            <div>
              {leadDate && (
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68] mb-2">
                  <Calendar className="w-3.5 h-3.5" />
                  {leadDate}
                </p>
              )}
              <h3 className="font-serif text-2xl font-medium leading-snug tracking-[-0.02em] text-[#101D35] group-hover:text-[#3C7892] transition-colors mb-2.5">
                {lead.title}
              </h3>
              {(lead.excerpt || lead.meta_description) && (
                <p className="text-sm leading-relaxed text-slate-700 line-clamp-3 mb-4">
                  {lead.excerpt || lead.meta_description}
                </p>
              )}
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[-0.015em] text-[#101D35] group-hover:text-[#3C7892] transition-colors">
              {ctaLabel(lead.type, lang)}
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>

        <div className="lg:col-span-5 flex flex-col gap-4">
          {rest.slice(0, 4).map((post, idx) => {
            const dt = formatPostDate(post, lang)
            return (
              <Link
                key={post.id}
                to={getPublicPostPath(post.type, post.slug)}
                className="group iamjos-card-premium iamjos-reveal flex bg-white overflow-hidden"
                style={{ transitionDelay: `${(idx + 1) * 70}ms` }}
              >
                <div className="w-28 sm:w-32 shrink-0 overflow-hidden bg-[#101D35]">
                  <PostThumb post={post} className="h-full w-full min-h-[104px]" />
                </div>
                <div className="flex flex-1 flex-col justify-center p-4 min-w-0">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[-0.015em] mb-1">
                    <span className="text-[#3C7892]">{typeLabel(post.type, lang)}</span>
                    {dt && <span className="text-slate-500">· {dt}</span>}
                  </div>
                  <h4 className="font-serif text-base font-medium leading-snug tracking-[-0.02em] text-[#101D35] group-hover:text-[#3C7892] transition-colors line-clamp-2">
                    {post.title}
                  </h4>
                  {(post.excerpt || post.meta_description) && (
                    <p className="text-xs text-slate-600 line-clamp-1 mt-1">
                      {post.excerpt || post.meta_description}
                    </p>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    )
  }

  // 2. HORIZONTAL ARTICLE LIST (2-Col Split Card with 42% Left Thumbnail)
  if (layout === 'horizontal_list') {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {posts.map((post, idx) => {
          const displayDate = formatPostDate(post, lang)
          const pills = [
            ...(post.categories?.map((c) => c.name) ?? []),
            ...(post.tags?.map((tg) => tg.name) ?? []),
          ].slice(0, 4)

          return (
            <Link
              key={post.id}
              to={getPublicPostPath(post.type, post.slug)}
              className="group iamjos-card-premium iamjos-reveal flex flex-col sm:flex-row bg-white overflow-hidden"
              style={{ transitionDelay: `${(idx % 4) * 70}ms` }}
            >
              <div className="relative sm:w-[42%] aspect-[16/10] sm:aspect-auto sm:min-h-[250px] shrink-0 overflow-hidden bg-[#101D35]">
                <PostThumb post={post} className="h-full w-full" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1528]/35 via-transparent to-transparent" />
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6 min-w-0">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68] mb-2">
                    {displayDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        {displayDate}
                      </span>
                    )}
                    {displayDate && <span className="text-slate-400">·</span>}
                    <span className="text-[#3C7892]">{typeLabel(post.type, lang)}</span>
                  </div>

                  <h3 className="font-serif text-xl font-medium leading-snug tracking-[-0.02em] text-[#101D35] group-hover:text-[#3C7892] transition-colors line-clamp-2 mb-2.5">
                    {post.title}
                  </h3>

                  {(post.excerpt || post.meta_description) && (
                    <p className="text-xs sm:text-sm leading-relaxed tracking-[-0.015em] text-slate-700 line-clamp-3 mb-4">
                      {post.excerpt || post.meta_description}
                    </p>
                  )}

                  {post.type === 'event' && post.event_location && (
                    <div className="mb-3 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <MapPin className="w-3.5 h-3.5 text-[#3C7892] shrink-0" />
                      <span className="truncate">{post.event_location}</span>
                    </div>
                  )}

                  {pills.length > 0 && (
                    <div className="mb-4 flex flex-wrap gap-1.5">
                      {pills.map((label, pIdx) => (
                        <span
                          key={`${label}-${pIdx}`}
                          className="border border-[#A7B5C4]/45 bg-[#F6F7F5] px-2.5 py-0.5 text-[11px] font-medium tracking-[-0.015em] text-slate-700"
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <span className="inline-flex items-center gap-1.5 bg-[#101D35] px-4 py-2 text-xs font-semibold tracking-[-0.015em] text-[#F6F7F5] transition-colors group-hover:bg-[#3C7892]">
                    <span>{ctaLabel(post.type, lang)}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    )
  }

  // 3. ASYMMETRIC CARD GRID (12-col alternating 7:5 / 5:7 rhythm)
  if (layout === 'asymmetric_grid') {
    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
        {posts.map((post, idx) => {
          const isWide = idx % 4 === 0 || idx % 4 === 3
          const dt = formatPostDate(post, lang)
          return (
            <Link
              key={post.id}
              to={getPublicPostPath(post.type, post.slug)}
              className={`group iamjos-card-premium iamjos-reveal bg-white overflow-hidden ${
                isWide ? 'md:col-span-7 flex flex-col sm:flex-row' : 'md:col-span-5 flex flex-col'
              }`}
              style={{ transitionDelay: `${(idx % 4) * 65}ms` }}
            >
              <div
                className={`overflow-hidden bg-[#101D35] shrink-0 ${
                  isWide ? 'sm:w-[44%] h-48 sm:h-auto' : 'h-44 w-full'
                }`}
              >
                <PostThumb post={post} className="h-full w-full" />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-1.5">
                    {typeLabel(post.type, lang)} {dt ? `· ${dt}` : ''}
                  </p>
                  <h3 className="font-serif text-lg sm:text-xl font-medium leading-snug text-[#101D35] group-hover:text-[#3C7892] transition-colors line-clamp-2 mb-2">
                    {post.title}
                  </h3>
                  {(post.excerpt || post.meta_description) && (
                    <p className="text-xs sm:text-sm text-slate-700 line-clamp-2 mb-3">
                      {post.excerpt || post.meta_description}
                    </p>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-[#101D35] group-hover:text-[#3C7892]">
                  {ctaLabel(post.type, lang)} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    )
  }

  // 4. MASONRY ARTICLE GRID (CSS multi-column editorial flow)
  if (layout === 'masonry_grid') {
    return (
      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 space-y-5">
        {posts.map((post, idx) => {
          const dt = formatPostDate(post, lang)
          const tall = idx % 2 === 0
          return (
            <Link
              key={post.id}
              to={getPublicPostPath(post.type, post.slug)}
              className="group break-inside-avoid iamjos-card-premium iamjos-reveal block bg-white overflow-hidden"
              style={{ transitionDelay: `${(idx % 3) * 65}ms` }}
            >
              <div className={`${tall ? 'h-56' : 'h-40'} overflow-hidden bg-[#101D35]`}>
                <PostThumb post={post} className="h-full w-full" />
              </div>
              <div className="p-5">
                <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68] mb-1.5">
                  {typeLabel(post.type, lang)} {dt ? `· ${dt}` : ''}
                </p>
                <h3 className="font-serif text-lg font-medium leading-snug text-[#101D35] group-hover:text-[#3C7892] transition-colors mb-2">
                  {post.title}
                </h3>
                {(post.excerpt || post.meta_description) && (
                  <p className={`text-xs sm:text-sm text-slate-700 ${tall ? 'line-clamp-4' : 'line-clamp-2'}`}>
                    {post.excerpt || post.meta_description}
                  </p>
                )}
              </div>
            </Link>
          )
        })}
      </div>
    )
  }

  // 5. FEATURED ARTICLE HERO (Full-width Hero Banner #1 + 3-col Grid)
  if (layout === 'featured_hero') {
    const [hero, ...others] = posts
    const heroDate = formatPostDate(hero, lang)
    return (
      <div className="space-y-6">
        <Link
          to={getPublicPostPath(hero.type, hero.slug)}
          className="group iamjos-reveal relative grid grid-cols-1 lg:grid-cols-12 overflow-hidden border border-[#101D35] bg-[#101D35] text-[#F6F7F5]"
        >
          <div className="lg:col-span-6 h-60 lg:h-80 overflow-hidden">
            <PostThumb post={hero} className="h-full w-full" />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center p-6 sm:p-10">
            <span className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68] mb-2">
              {lang === 'en' ? 'Featured Highlight' : 'Sorotan Utama'} · {typeLabel(hero.type, lang)}
              {heroDate ? ` · ${heroDate}` : ''}
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-medium leading-tight tracking-[-0.02em] text-[#F6F7F5] group-hover:text-[#B49A68] transition-colors mb-3">
              {hero.title}
            </h3>
            {(hero.excerpt || hero.meta_description) && (
              <p className="text-sm leading-relaxed text-slate-200 line-clamp-3 mb-6">
                {hero.excerpt || hero.meta_description}
              </p>
            )}
            <div>
              <span className="inline-flex items-center gap-2 bg-[#F6F7F5] px-4 py-2 text-xs font-bold uppercase text-[#101D35] group-hover:bg-[#B49A68] transition-colors">
                {ctaLabel(hero.type, lang)} <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </Link>

        {others.length > 0 && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {others.map((post, idx) => {
              const dt = formatPostDate(post, lang)
              return (
                <Link
                  key={post.id}
                  to={getPublicPostPath(post.type, post.slug)}
                  className="group iamjos-card-premium iamjos-reveal bg-white overflow-hidden flex flex-col"
                  style={{ transitionDelay: `${idx * 70}ms` }}
                >
                  <div className="h-44 overflow-hidden bg-[#101D35]">
                    <PostThumb post={post} className="h-full w-full" />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-bold uppercase text-[#3C7892] mb-1">
                        {typeLabel(post.type, lang)} {dt ? `· ${dt}` : ''}
                      </p>
                      <h4 className="font-serif text-lg font-medium leading-snug text-[#101D35] group-hover:text-[#3C7892] line-clamp-2">
                        {post.title}
                      </h4>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  // 6. MINIMALIST BLOG ARCHIVE (Clean typographic index with compact side thumb)
  if (layout === 'minimalist_archive') {
    return (
      <div className="border border-[#A7B5C4]/50 bg-white divide-y divide-[#A7B5C4]/35">
        {posts.map((post, idx) => {
          const dt = formatPostDate(post, lang)
          return (
            <Link
              key={post.id}
              to={getPublicPostPath(post.type, post.slug)}
              className="group iamjos-reveal flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 hover:bg-[#F6F7F5]/70 transition-colors"
              style={{ transitionDelay: `${(idx % 6) * 45}ms` }}
            >
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <div className="h-14 w-16 shrink-0 overflow-hidden bg-[#101D35]">
                  <PostThumb post={post} className="h-full w-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[-0.015em] mb-0.5">
                    <span className="text-[#3C7892]">{typeLabel(post.type, lang)}</span>
                    {dt && <span className="font-mono text-slate-600">· {dt}</span>}
                  </div>
                  <h3 className="font-serif text-lg font-medium text-[#101D35] group-hover:text-[#3C7892] transition-colors truncate">
                    {post.title}
                  </h3>
                </div>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-[#3C7892] group-hover:text-[#101D35]">
                {ctaLabel(post.type, lang)} <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          )
        })}
      </div>
    )
  }

  // 7. SPLIT SCREEN EDITORIAL LAYOUT (Sticky 35% dark panel left + scrollable 65% stream right)
  if (layout === 'split_screen') {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-4 lg:sticky lg:top-24 border border-[#101D35] bg-[#101D35] p-7 text-[#F6F7F5]">
          <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68] mb-2">
            {sectionEyebrow || (lang === 'en' ? 'Editorial Stream' : 'Arus Publikasi')}
          </p>
          <h3 className="font-serif text-2xl sm:text-3xl font-medium leading-tight mb-3">
            {sectionTitle || (lang === 'en' ? 'Latest Notes & Institutional Updates' : 'Berita & Wawasan Terbaru')}
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-300 mb-6">
            {lang === 'en'
              ? 'Curated scholarly publishing insights, platform announcements, and editorial governance notes.'
              : 'Kumpulan catatan editorial, pembaruan platform, dan panduan tata kelola penerbitan ilmiah.'}
          </p>
          <Link
            to={viewAllUrl}
            className="inline-flex items-center gap-2 bg-[#F6F7F5] px-4 py-2 text-xs font-bold uppercase text-[#101D35] hover:bg-[#B49A68] transition-colors"
          >
            {viewAllLabel || (lang === 'en' ? 'Explore All Articles' : 'Lihat Semua Artikel')}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="lg:col-span-8 space-y-4">
          {posts.map((post, idx) => {
            const dt = formatPostDate(post, lang)
            return (
              <Link
                key={post.id}
                to={getPublicPostPath(post.type, post.slug)}
                className="group iamjos-card-premium iamjos-reveal flex flex-col sm:flex-row bg-white overflow-hidden"
                style={{ transitionDelay: `${(idx % 5) * 60}ms` }}
              >
                <div className="sm:w-48 h-44 sm:h-auto shrink-0 overflow-hidden bg-[#101D35]">
                  <PostThumb post={post} className="h-full w-full" />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-center">
                  <p className="text-[11px] font-bold uppercase text-[#B49A68] mb-1">
                    {typeLabel(post.type, lang)} {dt ? `· ${dt}` : ''}
                  </p>
                  <h4 className="font-serif text-xl font-medium text-[#101D35] group-hover:text-[#3C7892] transition-colors mb-1.5">
                    {post.title}
                  </h4>
                  {(post.excerpt || post.meta_description) && (
                    <p className="text-xs sm:text-sm text-slate-700 line-clamp-2">
                      {post.excerpt || post.meta_description}
                    </p>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    )
  }

  // 8. MAGAZINE-STYLE CONTENT DISCOVERY (Interactive filter tabs + dense 4-col discovery grid)
  if (layout === 'magazine_discovery') {
    const tabs: { id: 'all' | PostType; label: string }[] = [
      { id: 'all', label: lang === 'en' ? 'All' : 'Semua' },
      { id: 'blog', label: 'Blog' },
      { id: 'news', label: lang === 'en' ? 'News' : 'Berita' },
      { id: 'event', label: lang === 'en' ? 'Events' : 'Agenda' },
    ]
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tb) => {
            const active = discoveryFilter === tb.id
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => setDiscoveryFilter(tb.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold tracking-[-0.015em] border transition-colors ${
                  active
                    ? 'border-[#101D35] bg-[#101D35] text-[#F6F7F5]'
                    : 'border-[#A7B5C4]/50 bg-white text-slate-700 hover:border-[#3C7892]'
                }`}
              >
                {tb.label}
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredDiscoveryPosts.map((post, idx) => {
            const dt = formatPostDate(post, lang)
            return (
              <Link
                key={post.id}
                to={getPublicPostPath(post.type, post.slug)}
                className="group iamjos-card-premium iamjos-reveal bg-white overflow-hidden flex flex-col"
                style={{ transitionDelay: `${(idx % 4) * 55}ms` }}
              >
                <div className="relative h-40 overflow-hidden bg-[#101D35]">
                  <PostThumb post={post} className="h-full w-full" />
                  <span className="absolute bottom-2 left-2 bg-[#101D35]/85 px-2 py-0.5 text-[10px] font-bold uppercase text-[#B49A68]">
                    {typeLabel(post.type, lang)}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    {dt && <p className="text-[10px] font-semibold text-slate-600 mb-1">{dt}</p>}
                    <h4 className="font-serif text-base font-medium leading-snug text-[#101D35] group-hover:text-[#3C7892] line-clamp-2 mb-1.5">
                      {post.title}
                    </h4>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-[#3C7892]">
                    {ctaLabel(post.type, lang)} <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    )
  }

  // 9 & 10. RESPONSIVE BLOG GRID & CARD-BASED CONTENT LAYOUT (3-Column Grid)
  const isCardBased = layout === 'card_based'
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {posts.map((post, idx) => {
        const dt = formatPostDate(post, lang)
        const pills = (post.categories?.map((c) => c.name) ?? []).slice(0, 2)
        return (
          <Link
            key={post.id}
            to={getPublicPostPath(post.type, post.slug)}
            className={`group iamjos-card-premium iamjos-reveal flex flex-col bg-white overflow-hidden ${
              isCardBased ? 'border-t-2 border-t-[#3C7892]' : ''
            }`}
            style={{ transitionDelay: `${(idx % 3) * 70}ms` }}
          >
            <div className="relative h-48 overflow-hidden bg-[#101D35]">
              <PostThumb post={post} className="h-full w-full" />
              {isCardBased && (
                <span className="absolute top-3 left-3 bg-[#101D35]/90 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#B49A68]">
                  {typeLabel(post.type, lang)}
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-2">
                  <span>{typeLabel(post.type, lang)}</span>
                  {dt && <span className="text-slate-600 font-medium normal-case">{dt}</span>}
                </div>
                <h3 className="font-serif text-xl font-medium leading-snug tracking-[-0.02em] text-[#101D35] group-hover:text-[#3C7892] transition-colors line-clamp-2 mb-2">
                  {post.title}
                </h3>
                {(post.excerpt || post.meta_description) && (
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-700 line-clamp-3 mb-4">
                    {post.excerpt || post.meta_description}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#A7B5C4]/25">
                <div className="flex flex-wrap gap-1 min-w-0">
                  {pills.map((p) => (
                    <span
                      key={p}
                      className="bg-[#F6F7F5] border border-[#A7B5C4]/40 px-2 py-0.5 text-[10px] font-semibold text-slate-700 truncate"
                    >
                      {p}
                    </span>
                  ))}
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold uppercase text-[#101D35] group-hover:text-[#3C7892]">
                  {ctaLabel(post.type, lang)} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
