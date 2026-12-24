import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowRight } from 'lucide-react'
import type { AppLang } from '@/i18n'
import type {
  HeroAnimationSpeed,
  HeroBgPreset,
  HeroTextAnimation,
  HomepageConfigData,
} from '@/shared/types'

interface HeroSectionProps {
  config?: Partial<HomepageConfigData> | null
  lang?: AppLang
  compact?: boolean
  animationKey?: number
}

const SPEED_CONFIG: Record<
  HeroAnimationSpeed,
  { durationMs: number; wordStaggerMs: number; charMs: number }
> = {
  slow: { durationMs: 1150, wordStaggerMs: 135, charMs: 58 },
  normal: { durationMs: 800, wordStaggerMs: 90, charMs: 36 },
  fast: { durationMs: 480, wordStaggerMs: 55, charMs: 22 },
}

export const HERO_VISUAL_DEFAULTS = {
  hero_bg_preset: 'dark_blueprint' as HeroBgPreset,
  hero_grid_opacity: 65,
  hero_overlay_opacity: 72,
  hero_show_focus_panel: true,
  hero_text_animation: 'fade_up' as HeroTextAnimation,
  hero_text_animation_speed: 'normal' as HeroAnimationSpeed,
}

export function HeroSection({
  config,
  lang = 'id',
  compact = false,
  animationKey = 0,
}: HeroSectionProps) {
  const localeHero = config?.sections_config?.[lang]?.hero ?? config?.sections_config?.id?.hero

  const preset: HeroBgPreset = config?.hero_bg_preset || HERO_VISUAL_DEFAULTS.hero_bg_preset
  const eyebrow = localeHero?.eyebrow?.trim() || config?.hero_eyebrow?.trim() || ''
  const title = localeHero?.title?.trim() || config?.hero_title?.trim() || ''
  const subtitle = localeHero?.subtitle?.trim() || config?.hero_subtitle?.trim() || ''
  const ctaLabel = localeHero?.cta_label?.trim() || config?.hero_cta_label?.trim() || ''
  const ctaUrl = localeHero?.cta_url?.trim() || config?.hero_cta_url?.trim() || '#capabilities'
  const secondaryCtaLabel =
    localeHero?.secondary_cta_label?.trim() ?? config?.hero_secondary_cta_label?.trim() ?? ''
  const secondaryCtaUrl =
    localeHero?.secondary_cta_url?.trim() ||
    config?.hero_secondary_cta_url?.trim() ||
    '#demonstration'

  const focusPanelTitle = localeHero?.focus_panel_title?.trim() || ''
  const focusPanelBadge = localeHero?.focus_panel_badge?.trim() || ''
  const focusItems = localeHero?.focus_items ?? []

  const gridOpacity =
    typeof config?.hero_grid_opacity === 'number'
      ? Math.min(100, Math.max(0, config.hero_grid_opacity)) / 100
      : HERO_VISUAL_DEFAULTS.hero_grid_opacity / 100

  const overlayOpacity =
    typeof config?.hero_overlay_opacity === 'number'
      ? Math.min(95, Math.max(20, config.hero_overlay_opacity)) / 100
      : HERO_VISUAL_DEFAULTS.hero_overlay_opacity / 100

  const showFocusPanel =
    (typeof config?.hero_show_focus_panel === 'boolean'
      ? config.hero_show_focus_panel
      : HERO_VISUAL_DEFAULTS.hero_show_focus_panel) && focusItems.length > 0

  const bgImageUrl =
    (config?.hero_bg_image_id && config.hero_bg_image_id > 0
      ? `/api/media/${config.hero_bg_image_id}/file`
      : '') ||
    config?.hero_bg_image_url?.trim() ||
    ''

  const textAnimation: HeroTextAnimation =
    config?.hero_text_animation || HERO_VISUAL_DEFAULTS.hero_text_animation
  const animationSpeed: HeroAnimationSpeed =
    config?.hero_text_animation_speed || HERO_VISUAL_DEFAULTS.hero_text_animation_speed
  const speed = SPEED_CONFIG[animationSpeed]

  const sectionRef = useRef<HTMLElement | null>(null)
  const [typedLength, setTypedLength] = useState(0)
  const [viewportReplayKey, setViewportReplayKey] = useState(0)
  const [mountAnimTick, setMountAnimTick] = useState(0)

  // Guarantee initial paint completes before triggering entrance CSS animations
  useEffect(() => {
    if (textAnimation === 'none' || textAnimation === 'typewriter') return
    let raf2 = 0
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setMountAnimTick((t) => t + 1)
      })
    })
    return () => {
      window.cancelAnimationFrame(raf1)
      if (raf2) window.cancelAnimationFrame(raf2)
    }
  }, [textAnimation, animationSpeed, lang, title])

  // Replay non-typewriter hero animations cleanly when public Hero re-enters viewport
  useEffect(() => {
    if (compact || textAnimation === 'none' || textAnimation === 'typewriter') return
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return

    let wasHidden = false
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          wasHidden = true
        } else if (wasHidden) {
          wasHidden = false
          setViewportReplayKey((k) => k + 1)
        }
      },
      { threshold: 0.25 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [compact, textAnimation])

  // Smooth looping Academic Typewriter (type -> pause -> erase -> retype)
  useEffect(() => {
    if (textAnimation !== 'typewriter' || !title) {
      setTypedLength(title.length)
      return
    }

    let cancelled = false
    let timerId: number | undefined
    let current = 0
    let direction: 'typing' | 'deleting' = 'typing'

    setTypedLength(0)

    const step = () => {
      if (cancelled) return
      if (direction === 'typing') {
        current += 1
        setTypedLength(current)
        if (current >= title.length) {
          direction = 'deleting'
          timerId = window.setTimeout(step, 2400)
        } else {
          timerId = window.setTimeout(step, speed.charMs)
        }
      } else {
        current -= 1
        setTypedLength(Math.max(0, current))
        if (current <= 0) {
          direction = 'typing'
          timerId = window.setTimeout(step, 420)
        } else {
          timerId = window.setTimeout(step, Math.max(12, Math.round(speed.charMs * 0.45)))
        }
      }
    }

    timerId = window.setTimeout(step, 180)

    return () => {
      cancelled = true
      if (timerId) window.clearTimeout(timerId)
    }
  }, [textAnimation, speed.charMs, title, animationKey])

  const animInstanceKey = `${textAnimation}-${animationSpeed}-${lang}-${animationKey}-${viewportReplayKey}-${mountAnimTick}`
  const titleWords = title.split(/\s+/).filter(Boolean)

  const getAnimClass = (mode: 'fade_up' | 'blur_in') =>
    mode === 'blur_in' ? 'iamjos-hero-blur-in' : 'iamjos-hero-fade-up'

  const makeAnimStyle = (durMs: number, delayMs: number): CSSProperties =>
    ({
      '--iamjos-anim-dur': `${durMs}ms`,
      animationDuration: `${durMs}ms`,
      animationDelay: `${delayMs}ms`,
    }) as CSSProperties

  const isDark = preset === 'dark_blueprint' || preset === 'editorial_photo'

  const sectionBackgroundStyle =
    preset === 'dark_blueprint'
      ? { background: 'linear-gradient(135deg, #0B1528 0%, #101D35 55%, #162B47 100%)' }
      : preset === 'light_manuscript'
        ? { background: 'linear-gradient(180deg, #F6F7F5 0%, #EEF2F3 100%)' }
        : { backgroundColor: '#0B1528' }

  const gridStyle = isDark
    ? {
        backgroundImage:
          'linear-gradient(to right, rgba(167, 181, 196, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(167, 181, 196, 0.14) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
        opacity: preset === 'editorial_photo' ? gridOpacity * 0.85 : gridOpacity,
      }
    : {
        backgroundImage:
          'linear-gradient(to right, rgba(16, 29, 53, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(16, 29, 53, 0.08) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
        opacity: gridOpacity,
      }

  const overlayStyle =
    preset === 'editorial_photo'
      ? {
          background: `linear-gradient(105deg, rgba(11, 21, 40, ${Math.min(0.95, overlayOpacity + 0.12)}) 0%, rgba(16, 29, 53, ${overlayOpacity}) 60%, rgba(22, 43, 71, ${Math.max(0.35, overlayOpacity - 0.15)}) 100%)`,
        }
      : preset === 'dark_blueprint'
        ? {
            background:
              'radial-gradient(circle at 82% 20%, rgba(60, 120, 146, 0.24), transparent 55%)',
          }
        : {
            background:
              'radial-gradient(circle at 85% 18%, rgba(60, 120, 146, 0.12), transparent 52%)',
          }

  const constellationStroke =
    preset === 'editorial_photo'
      ? 'rgba(180, 154, 104, 0.30)'
      : preset === 'dark_blueprint'
        ? 'rgba(167, 181, 196, 0.26)'
        : 'rgba(16, 29, 53, 0.14)'

  return (
    <section
      ref={sectionRef}
      className={`relative overflow-hidden border-b border-[#A7B5C4]/40 ${
        compact ? 'rounded-[20px] border' : ''
      }`}
      style={sectionBackgroundStyle}
    >
      {/* Layer 1: Editorial Photo */}
      {preset === 'editorial_photo' && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={
            bgImageUrl
              ? { backgroundImage: `url(${bgImageUrl})` }
              : {
                  backgroundImage:
                    'radial-gradient(circle at 75% 25%, #2b4c6f 0%, #16243d 48%, #0a1222 100%)',
                }
          }
        >
          {!bgImageUrl && (
            <svg
              className="h-full w-full opacity-35"
              viewBox="0 0 1200 420"
              preserveAspectRatio="xMidYMid slice"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="iamjosArchGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#B49A68" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#101D35" stopOpacity="0.05" />
                </linearGradient>
              </defs>
              <g stroke="url(#iamjosArchGrad)" strokeWidth="1.5" fill="none">
                <path d="M80 420 V160 A90 90 0 0 1 260 160 V420" />
                <path d="M300 420 V140 A110 110 0 0 1 520 140 V420" />
                <path d="M560 420 V140 A110 110 0 0 1 780 140 V420" />
                <path d="M820 420 V160 A90 90 0 0 1 1000 160 V420" />
                <line x1="0" y1="310" x2="1200" y2="310" strokeDasharray="4 6" />
                <line x1="0" y1="220" x2="1200" y2="220" strokeDasharray="2 8" />
              </g>
            </svg>
          )}
        </div>
      )}

      {/* Layer 2: Scientific Depth / Overlay */}
      <div className="pointer-events-none absolute inset-0" style={overlayStyle} />

      {/* Layer 3: Scientific Coordinate Grid */}
      <div className="pointer-events-none absolute inset-0" style={gridStyle} />

      {/* Layer 4: Subtle Scholarly Citation Network */}
      <svg
        className="pointer-events-none absolute right-0 top-0 h-full w-full max-w-[680px]"
        viewBox="0 0 620 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <g stroke={constellationStroke} strokeWidth="1">
          <circle cx="485" cy="92" r="78" strokeDasharray="3 5" />
          <circle cx="485" cy="92" r="132" strokeDasharray="2 6" />
          <line x1="340" y1="45" x2="485" y2="92" />
          <line x1="485" y1="92" x2="560" y2="195" />
          <line x1="485" y1="92" x2="395" y2="230" />
          <line x1="395" y1="230" x2="560" y2="195" />
          <line x1="395" y1="230" x2="290" y2="295" />
          <line x1="560" y1="195" x2="515" y2="310" />
        </g>
        <g>
          <circle cx="485" cy="92" r="4" fill="#B49A68" />
          <circle cx="340" cy="45" r="2.5" fill="#3C7892" />
          <circle cx="560" cy="195" r="3" fill="#3C7892" />
          <circle cx="395" cy="230" r="3" fill="#B49A68" />
          <circle cx="290" cy="295" r="2.5" fill="#3C7892" />
          <circle cx="515" cy="310" r="2.5" fill="#A7B5C4" />
        </g>
      </svg>

      {/* Top Accent Bar */}
      <div className="relative z-10 h-[3px] w-full bg-gradient-to-r from-[#B49A68] via-[#3C7892] to-transparent" />

      {/* Main Content */}
      <div
        className={
          compact
            ? 'relative z-10 px-6 py-7 sm:px-7 sm:py-8'
            : 'relative z-10 mx-auto max-w-7xl px-5 py-20 lg:py-28'
        }
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div
            key={animInstanceKey}
            className={showFocusPanel ? 'lg:col-span-8 min-w-0' : 'lg:col-span-10 min-w-0'}
          >
            {eyebrow && (
              <div
                className={`mb-4 inline-flex items-center gap-2 ${
                  textAnimation === 'fade_up' || textAnimation === 'blur_in'
                    ? getAnimClass(textAnimation)
                    : ''
                }`}
                style={
                  textAnimation === 'fade_up' || textAnimation === 'blur_in'
                    ? makeAnimStyle(speed.durationMs, 0)
                    : undefined
                }
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#B49A68]" />
                <p
                  className={`text-[11px] font-bold uppercase tracking-[-0.015em] ${
                    isDark ? 'text-[#B49A68]' : 'text-[#3C7892]'
                  }`}
                >
                  {eyebrow}
                </p>
              </div>
            )}

            <h1
              className={`font-serif font-medium leading-[1.08] tracking-[-0.025em] ${
                compact ? 'text-2xl sm:text-3xl' : 'text-4xl sm:text-5xl lg:text-[56px]'
              } ${isDark ? 'text-[#F6F7F5]' : 'text-[#101D35]'} ${
                textAnimation === 'fade_up' || textAnimation === 'blur_in'
                  ? getAnimClass(textAnimation)
                  : ''
              }`}
              style={
                textAnimation === 'fade_up'
                  ? makeAnimStyle(speed.durationMs, 90)
                  : textAnimation === 'blur_in'
                    ? makeAnimStyle(speed.durationMs + 120, 80)
                    : undefined
              }
            >
              {textAnimation === 'word_reveal' ? (
                titleWords.map((word, index) => (
                  <span key={`${word}-${index}`} className="iamjos-word-clip">
                    <span
                      className="iamjos-word-inner"
                      style={makeAnimStyle(speed.durationMs, index * speed.wordStaggerMs)}
                    >
                      {word}
                    </span>
                  </span>
                ))
              ) : textAnimation === 'typewriter' ? (
                <span className="relative inline-block">
                  <span className="invisible select-none" aria-hidden="true">
                    {title}
                  </span>
                  <span className="absolute inset-0">
                    <span>{title.slice(0, typedLength)}</span>
                    <span className="iamjos-tw-cursor" aria-hidden="true" />
                  </span>
                </span>
              ) : (
                title
              )}
            </h1>

            {subtitle && (
              <p
                className={`mt-5 max-w-2xl leading-relaxed tracking-[-0.015em] ${
                  compact ? 'text-xs sm:text-sm' : 'text-base sm:text-lg'
                } ${isDark ? 'text-slate-200' : 'text-slate-700'} ${
                  textAnimation !== 'none'
                    ? getAnimClass(textAnimation === 'blur_in' ? 'blur_in' : 'fade_up')
                    : ''
                }`}
                style={
                  textAnimation === 'word_reveal'
                    ? makeAnimStyle(speed.durationMs, titleWords.length * speed.wordStaggerMs + 80)
                    : textAnimation === 'typewriter'
                      ? makeAnimStyle(speed.durationMs, 160)
                      : textAnimation === 'fade_up' || textAnimation === 'blur_in'
                        ? makeAnimStyle(speed.durationMs, 190)
                        : undefined
                }
              >
                {subtitle}
              </p>
            )}

            <div
              className={`${compact ? 'mt-5 gap-3' : 'mt-9 gap-4'} flex flex-wrap items-center ${
                textAnimation !== 'none'
                  ? getAnimClass(textAnimation === 'blur_in' ? 'blur_in' : 'fade_up')
                  : ''
              }`}
              style={
                textAnimation === 'word_reveal'
                  ? makeAnimStyle(speed.durationMs, titleWords.length * speed.wordStaggerMs + 200)
                  : textAnimation === 'typewriter'
                    ? makeAnimStyle(speed.durationMs, 280)
                    : textAnimation === 'fade_up' || textAnimation === 'blur_in'
                      ? makeAnimStyle(speed.durationMs, 310)
                      : undefined
              }
            >
              {ctaLabel && (
                <a
                  href={compact ? undefined : ctaUrl}
                  onClick={compact ? (e) => e.preventDefault() : undefined}
                  className={`inline-flex items-center gap-2 border font-semibold tracking-[-0.015em] transition-colors ${
                    compact ? 'px-4 py-2 text-xs' : 'px-6 py-3 text-sm'
                  } ${
                    isDark
                      ? 'border-[#F6F7F5] bg-[#F6F7F5] text-[#101D35] hover:border-[#B49A68] hover:bg-[#B49A68] hover:text-[#101D35]'
                      : 'border-[#101D35] bg-[#101D35] text-[#F6F7F5] hover:border-[#3C7892] hover:bg-[#3C7892]'
                  }`}
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              )}

              {secondaryCtaLabel && (
                <a
                  href={compact ? undefined : secondaryCtaUrl}
                  onClick={compact ? (e) => e.preventDefault() : undefined}
                  className={`inline-flex items-center gap-2 border font-semibold tracking-[-0.015em] transition-colors ${
                    compact ? 'px-4 py-2 text-xs' : 'px-6 py-3 text-sm'
                  } ${
                    isDark
                      ? 'border-[#A7B5C4]/50 bg-white/5 text-[#F6F7F5] hover:border-[#F6F7F5] hover:bg-white/10'
                      : 'border-[#101D35]/30 bg-white text-[#101D35] hover:border-[#101D35]'
                  }`}
                >
                  <span>{secondaryCtaLabel}</span>
                </a>
              )}
            </div>
          </div>

          {showFocusPanel && (
            <div
              key={`panel-${animInstanceKey}`}
              className={`lg:col-span-4 rounded-xl border p-5 backdrop-blur-sm ${
                isDark
                  ? 'border-[#A7B5C4]/30 bg-[#0B1528]/65'
                  : 'border-[#A7B5C4]/55 bg-white/85'
              } ${
                textAnimation !== 'none'
                  ? getAnimClass(textAnimation === 'blur_in' ? 'blur_in' : 'fade_up')
                  : ''
              }`}
              style={
                textAnimation !== 'none'
                  ? makeAnimStyle(speed.durationMs, 360)
                  : undefined
              }
            >
              <div className="mb-3 flex items-center justify-between gap-2 min-w-0">
                <p
                  className={`text-[11px] font-bold uppercase tracking-[-0.015em] whitespace-nowrap truncate ${
                    isDark ? 'text-slate-200' : 'text-slate-600'
                  }`}
                  title={focusPanelTitle}
                >
                  {focusPanelTitle}
                </p>
                {focusPanelBadge && (
                  <span className="shrink-0 whitespace-nowrap rounded border border-[#B49A68]/50 px-2 py-0.5 text-[11px] font-semibold tracking-[-0.015em] text-[#B49A68]">
                    {focusPanelBadge}
                  </span>
                )}
              </div>

              <dl className={`${compact ? 'space-y-2 text-xs' : 'space-y-3 text-sm'} tracking-[-0.015em]`}>
                {focusItems.map((item, idx) => (
                  <div
                    key={`${item.label}-${idx}`}
                    className={`flex justify-between gap-4 ${
                      idx < focusItems.length - 1
                        ? `border-b pb-2 ${isDark ? 'border-[#A7B5C4]/20' : 'border-[#A7B5C4]/35'}`
                        : ''
                    }`}
                  >
                    <dt className={isDark ? 'text-[#A7B5C4]' : 'text-slate-600'}>{item.label}</dt>
                    <dd
                      className={`text-right font-semibold ${
                        isDark ? 'text-[#F6F7F5]' : 'text-[#101D35]'
                      }`}
                    >
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
