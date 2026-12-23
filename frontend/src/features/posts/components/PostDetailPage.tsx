import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Copy,
  Mail,
  MapPin,
  Share2,
  Tag as TagIcon,
  User,
} from 'lucide-react'
import { publicApiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'
import { getCurrentLang } from '@/i18n'
import {
  DEFAULT_POST_THUMBNAILS,
  getPostThumbnailUrl,
  getPublicPostPath,
} from '@/shared/utils/mediaUrl'
import type { PostData, PostType } from '@/shared/types'

interface PostDetailPageProps {
  type: PostType
}

function getTypeLabel(type: PostType, lang: 'id' | 'en'): string {
  if (type === 'news') return lang === 'en' ? 'News' : 'Berita'
  if (type === 'event') return lang === 'en' ? 'Event' : 'Agenda'
  return 'Blog'
}

export default function PostDetailPage({ type }: PostDetailPageProps) {
  const { slug } = useParams<{ slug: string }>()
  const { t, i18n } = useTranslation()
  const lang = getCurrentLang(i18n.language)
  const [copied, setCopied] = useState(false)

  const listPath = type === 'event' ? '/events' : `/${type}`

  const { data: post, isLoading, isError } = useQuery({
    queryKey: ['public-post', type, slug],
    queryFn: () =>
      publicApiClient
        .get<{ success: boolean; data: PostData }>(
          ENDPOINTS.PUBLIC.POST_BY_TYPE_SLUG(type, slug!),
        )
        .then((res) => res.data.data),
    enabled: !!slug,
    placeholderData: keepPreviousData,
  })

  const { data: otherPostsData } = useQuery({
    queryKey: ['public-other-posts', type],
    queryFn: () =>
      publicApiClient
        .get<{ success: boolean; data: { data: PostData[] } }>(ENDPOINTS.PUBLIC.POSTS, {
          params: { per_page: 9 },
        })
        .then((res) => res.data.data.data)
        .catch(() => [] as PostData[]),
    staleTime: 1000 * 60 * 5,
  })

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [type, slug])

  useEffect(() => {
    if (post) {
      document.title = post.meta_title || post.title
    }
  }, [post])

  if (isLoading && !post) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#F6F7F5]">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (isError || !post) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-5 text-center bg-[#F6F7F5]">
        <h1 className="font-serif text-3xl font-medium text-[#101D35] mb-2">
          {t('posts.notFoundTitle')}
        </h1>
        <p className="text-sm text-slate-600 mb-6 max-w-md">{t('posts.notFoundDesc')}</p>
        <Link
          to={listPath}
          className="inline-flex items-center gap-2 border border-[#101D35] bg-[#101D35] px-5 py-2.5 text-sm font-semibold text-[#F6F7F5] hover:bg-[#3C7892] hover:border-[#3C7892] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('posts.backToList')}
        </Link>
      </div>
    )
  }

  const locale = lang === 'en' ? 'en-US' : 'id-ID'
  const formatDate = (val?: string | null, short = false) =>
    val
      ? new Date(val).toLocaleDateString(locale, {
          year: 'numeric',
          month: short ? 'short' : 'long',
          day: 'numeric',
        })
      : null

  const coverUrl = getPostThumbnailUrl(post.featured_image, post.type, '800')
  const coverFallback = DEFAULT_POST_THUMBNAILS[post.type]

  const relatedPosts = (otherPostsData ?? []).filter((p) => p.id !== post.id)
  const sidebarPosts = relatedPosts.slice(0, 5)
  const bottomPosts = relatedPosts.slice(0, 3)

  const shareUrl = typeof window !== 'undefined' ? window.location.href : ''
  const encodedUrl = encodeURIComponent(shareUrl)
  const encodedTitle = encodeURIComponent(post.title)

  const shareChannels = [
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      classes:
        'border-[#16A34A]/35 bg-[#16A34A]/10 text-[#15803D] hover:bg-[#16A34A] hover:text-white hover:border-[#16A34A]',
    },
    {
      name: 'X',
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      classes:
        'border-[#101D35]/25 bg-[#101D35]/5 text-[#101D35] hover:bg-[#101D35] hover:text-white hover:border-[#101D35]',
    },
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      classes:
        'border-[#0A66C2]/30 bg-[#0A66C2]/10 text-[#0A66C2] hover:bg-[#0A66C2] hover:text-white hover:border-[#0A66C2]',
    },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      classes:
        'border-[#1877F2]/30 bg-[#1877F2]/10 text-[#1877F2] hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2]',
    },
  ]

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      const input = document.createElement('input')
      input.value = shareUrl
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <article className="bg-[#F6F7F5] pb-20">
      {/* Header Banner — Compact & Dense */}
      <header className="border-b border-[#A7B5C4]/40 bg-[#101D35] text-[#F6F7F5]">
        <div className="mx-auto max-w-7xl px-5 py-8 sm:py-9">
          <div className="max-w-4xl">
            <Link
              to={listPath}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[-0.015em] text-[#B49A68] hover:text-[#F6F7F5] transition-colors mb-3.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t('posts.backToList')}
            </Link>

            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="border border-[#B49A68]/60 bg-[#B49A68]/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68]">
                {getTypeLabel(post.type, lang)}
              </span>
              {post.categories?.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  className="border border-[#A7B5C4]/40 px-2.5 py-0.5 text-[11px] font-semibold tracking-[-0.015em] text-[#CBD5E1] hover:border-[#F6F7F5] hover:text-white transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-medium leading-tight tracking-[-0.025em] text-[#F6F7F5]">
              {post.title}
            </h1>

            {(post.excerpt || post.meta_description) && (
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed tracking-[-0.015em] text-[#CBD5E1]">
                {post.excerpt || post.meta_description}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-[#A7B5C4]">
              {post.author?.name && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#B49A68]" />
                  {post.author.name}
                </span>
              )}
              {(post.published_at || post.created_at) && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#B49A68]" />
                  {t('posts.publishedOn')}: {formatDate(post.published_at || post.created_at)}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main 2-Column Editorial Container (8:4) */}
      <div className="mx-auto max-w-7xl px-5 -mt-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left 8 Columns: Article Body + Social Share Bar */}
          <div className="lg:col-span-8 space-y-5 min-w-0">
            <div className="border border-[#A7B5C4]/45 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
              <img
                src={coverUrl}
                alt={post.title}
                onError={(e) => {
                  const el = e.currentTarget
                  if (!el.dataset.fb) {
                    el.dataset.fb = '1'
                    el.src = coverFallback
                  }
                }}
                className="w-full max-h-[440px] object-cover border-b border-slate-100"
              />

              {post.type === 'event' && (post.event_start_date || post.event_location) && (
                <div className="border-b border-[#A7B5C4]/30 bg-[#F6F7F5] px-6 sm:px-8 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {post.event_start_date && (
                    <div className="flex items-start gap-2.5">
                      <Calendar className="w-4 h-4 text-[#3C7892] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                          {t('posts.eventSchedule')}
                        </p>
                        <p className="text-sm font-semibold text-[#101D35]">
                          {formatDate(post.event_start_date)}
                          {post.event_end_date && post.event_end_date !== post.event_start_date
                            ? ` — ${formatDate(post.event_end_date)}`
                            : ''}
                        </p>
                      </div>
                    </div>
                  )}
                  {post.event_location && (
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#3C7892] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                          {t('posts.eventLocation')}
                        </p>
                        <p className="text-sm font-semibold text-[#101D35]">{post.event_location}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="px-6 sm:px-8 py-7 sm:py-8">
                <div
                  className="iamjos-prose"
                  dangerouslySetInnerHTML={{ __html: post.content || '' }}
                />

                {post.tags && post.tags.length > 0 && (
                  <div className="mt-10 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
                    <TagIcon className="w-4 h-4 text-slate-500 mr-1" />
                    {post.tags.map((tag) => (
                      <Link
                        key={tag.id}
                        to={`/tag/${tag.slug}`}
                        className="border border-[#A7B5C4]/45 bg-[#F6F7F5] px-3 py-1 text-xs font-semibold tracking-[-0.015em] text-slate-700 hover:bg-[#3C7892] hover:border-[#3C7892] hover:text-white transition-colors"
                      >
                        #{tag.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Social Share Bar */}
            <div className="border border-[#A7B5C4]/45 bg-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[-0.015em] text-[#101D35]">
                <Share2 className="w-4 h-4 text-[#3C7892]" />
                <span>{lang === 'en' ? 'Share This Article' : 'Bagikan Artikel Ini'}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {shareChannels.map((ch) => (
                  <a
                    key={ch.name}
                    href={ch.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`border px-3 py-1.5 text-xs font-semibold tracking-[-0.015em] transition-colors ${ch.classes}`}
                  >
                    {ch.name}
                  </a>
                ))}

                <a
                  href={`mailto:?subject=${encodedTitle}&body=${encodedTitle}%0A${encodedUrl}`}
                  className="inline-flex items-center gap-1 border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-700 hover:text-white transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Email
                </a>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 border border-[#101D35] bg-[#101D35] px-3.5 py-1.5 text-xs font-semibold text-[#F6F7F5] hover:bg-[#3C7892] hover:border-[#3C7892] transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#B49A68]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {copied
                      ? lang === 'en'
                        ? 'Copied!'
                        : 'Tersalin!'
                      : lang === 'en'
                        ? 'Copy Link'
                        : 'Salin Tautan'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Right 4 Columns: Sticky Sidebar (Other Articles + Compact CTA) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5 mt-2 lg:mt-6">
            {sidebarPosts.length > 0 && (
              <div className="border border-[#A7B5C4]/45 bg-white p-5">
                <div className="flex items-center justify-between gap-2 border-b border-[#A7B5C4]/30 pb-3 mb-4">
                  <h2 className="text-xs font-bold uppercase tracking-[-0.015em] text-[#3C7892]">
                    {lang === 'en' ? 'Other Articles & News' : 'Artikel & Berita Lainnya'}
                  </h2>
                  <Link
                    to={listPath}
                    className="text-[11px] font-semibold text-slate-600 hover:text-[#101D35]"
                  >
                    {lang === 'en' ? 'All →' : 'Semua →'}
                  </Link>
                </div>

                <ul className="divide-y divide-[#A7B5C4]/25">
                  {sidebarPosts.map((item) => {
                    const thumb = getPostThumbnailUrl(item.featured_image, item.type, '300')
                    const fb = DEFAULT_POST_THUMBNAILS[item.type]
                    const dt = formatDate(
                      item.type === 'event' ? item.event_start_date || item.published_at : item.published_at || item.created_at,
                      true,
                    )
                    return (
                      <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                        <Link
                          to={getPublicPostPath(item.type, item.slug)}
                          className="group flex items-start gap-3"
                        >
                          <div className="h-14 w-16 shrink-0 overflow-hidden bg-[#101D35]">
                            <img
                              src={thumb}
                              alt={item.title}
                              onError={(e) => {
                                const el = e.currentTarget
                                if (!el.dataset.fb) {
                                  el.dataset.fb = '1'
                                  el.src = fb
                                }
                              }}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              loading="lazy"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-bold uppercase tracking-[-0.015em] text-[#B49A68] mb-0.5">
                              {getTypeLabel(item.type, lang)} {dt ? `· ${dt}` : ''}
                            </p>
                            <h3 className="font-serif text-sm font-medium leading-snug text-[#101D35] group-hover:text-[#3C7892] transition-colors line-clamp-2">
                              {item.title}
                            </h3>
                          </div>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}

            {/* Compact Institutional CTA Card */}
            <div className="relative overflow-hidden border border-[#B49A68]/50 bg-[#101D35] p-5 text-[#F6F7F5]">
              <div className="absolute top-0 left-0 h-[2px] w-full bg-gradient-to-r from-[#B49A68] via-[#3C7892] to-transparent" />
              <p className="text-[10px] font-bold uppercase tracking-[-0.015em] text-[#B49A68] mb-1.5">
                {lang === 'en' ? 'Need Documentation or a Demo?' : 'Butuh Panduan atau Demo?'}
              </p>
              <h3 className="font-serif text-lg font-medium leading-snug mb-2">
                {lang === 'en'
                  ? 'Explore IamJOS v1.1 LTS for Your Institution'
                  : 'Eksplorasi IamJOS v1.1 LTS untuk Institusi Anda'}
              </h3>
              <p className="text-xs leading-relaxed text-slate-300 mb-4">
                {lang === 'en'
                  ? 'Review our role-based editorial guides or schedule an institutional architecture walkthrough.'
                  : 'Pelajari panduan tutorial berbasis peran atau jadwalkan sesi demonstrasi infrastruktur jurnal.'}
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="/#demonstration"
                  className="inline-flex items-center gap-1.5 bg-[#F6F7F5] px-3.5 py-2 text-xs font-bold text-[#101D35] hover:bg-[#B49A68] transition-colors"
                >
                  <span>{lang === 'en' ? 'Request Demo' : 'Minta Demo'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
                <Link
                  to="/docs"
                  className="inline-flex items-center gap-1.5 border border-[#B49A68]/60 px-3.5 py-2 text-xs font-semibold text-[#B49A68] hover:bg-[#B49A68]/15 transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'Open Docs' : 'Buka Docs'}</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Bottom Section: 3-Column Related Articles with HD Thumbnails */}
        {bottomPosts.length > 0 && (
          <section className="mt-14 pt-10 border-t border-[#A7B5C4]/45">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-1">
                  {lang === 'en' ? 'CONTINUE READING' : 'BACA JUGA'}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#101D35]">
                  {lang === 'en' ? 'More Articles & Updates' : 'Artikel & Pembaruan Lainnya'}
                </h2>
              </div>
              <Link
                to={listPath}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#3C7892] hover:text-[#101D35] transition-colors"
              >
                <span>{lang === 'en' ? 'View all posts' : 'Lihat semua artikel'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {bottomPosts.map((item) => {
                const thumb = getPostThumbnailUrl(item.featured_image, item.type, '800')
                const fb = DEFAULT_POST_THUMBNAILS[item.type]
                const dt = formatDate(
                  item.type === 'event' ? item.event_start_date || item.published_at : item.published_at || item.created_at,
                  true,
                )
                return (
                  <Link
                    key={item.id}
                    to={getPublicPostPath(item.type, item.slug)}
                    className="group iamjos-card-premium flex flex-col bg-white overflow-hidden"
                  >
                    <div className="relative h-48 overflow-hidden bg-[#101D35]">
                      <img
                        src={thumb}
                        alt={item.title}
                        onError={(e) => {
                          const el = e.currentTarget
                          if (!el.dataset.fb) {
                            el.dataset.fb = '1'
                            el.src = fb
                          }
                        }}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        loading="lazy"
                      />
                      <span className="absolute top-3 left-3 bg-[#101D35]/90 border border-[#B49A68]/50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#B49A68]">
                        {getTypeLabel(item.type, lang)}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        {dt && (
                          <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 mb-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#3C7892]" />
                            {dt}
                          </p>
                        )}
                        <h3 className="font-serif text-lg font-medium leading-snug tracking-[-0.02em] text-[#101D35] group-hover:text-[#3C7892] transition-colors line-clamp-2 mb-2">
                          {item.title}
                        </h3>
                        {(item.excerpt || item.meta_description) && (
                          <p className="text-xs sm:text-sm leading-relaxed text-slate-700 line-clamp-2 mb-4">
                            {item.excerpt || item.meta_description}
                          </p>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[-0.015em] text-[#101D35] group-hover:text-[#3C7892] transition-colors">
                        <span>{lang === 'en' ? 'Read More' : 'Baca Selengkapnya'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </article>
  )
}
