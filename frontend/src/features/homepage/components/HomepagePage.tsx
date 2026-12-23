import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import {
  Save,
  Loader2,
  LayoutDashboard,
  Blocks,
  Sparkles,
  Eye,
  RotateCcw,
  Globe,
  Plus,
  Trash2,
} from 'lucide-react'
import { format } from 'date-fns'
import { useHomepageConfig, useHomepageMutation } from '../hooks/useHomepage'
import { HeroSection, HERO_VISUAL_DEFAULTS } from './HeroSection'
import { HomepageSectionsEditor } from './HomepageSectionsEditor'
import { NEWS_LAYOUT_OPTIONS } from '@/features/posts/components/NewsLayoutRenderer'
import { ImageUploader } from '@/shared/components/ui/ImageUploader'
import { PageBuilder } from '@/features/page-builder'
import type { AppLang } from '@/i18n'
import type {
  HeroAnimationSpeed,
  HeroBgPreset,
  HeroTextAnimation,
  HomepageAgendaSection,
  HomepageConfigData,
  HomepageLocaleSections,
  HomepagePromoSection,
  HomepageSectionsConfig,
  NewsLayoutMode,
} from '@/shared/types'
import type { PageBuilderLayout } from '@/features/page-builder/types'

const HERO_ANIMATION_PRESETS: {
  id: HeroTextAnimation
  label: string
  hint: string
}[] = [
  { id: 'fade_up', label: 'Editorial Fade-Up', hint: 'Default — naik halus + fade' },
  { id: 'word_reveal', label: 'Word-by-Word Reveal', hint: 'Kata muncul berurutan' },
  { id: 'typewriter', label: 'Academic Typewriter', hint: 'Efek ketik + kursor emas' },
  { id: 'blur_in', label: 'Subtle Blur-In', hint: 'Masuk dari fokus lembut' },
  { id: 'none', label: 'None (Statis)', hint: 'Tanpa animasi teks' },
]

const HERO_ANIMATION_SPEEDS: { id: HeroAnimationSpeed; label: string }[] = [
  { id: 'slow', label: 'Lambat' },
  { id: 'normal', label: 'Normal' },
  { id: 'fast', label: 'Cepat' },
]

const HERO_PRESETS: {
  id: HeroBgPreset
  name: string
  badge: string
  description: string
  swatch: string
}[] = [
  {
    id: 'dark_blueprint',
    name: 'Dark Academic Blueprint',
    badge: 'Default',
    description: 'Latar navy mendalam, grid koordinat ilmiah, konstelasi sitasi & aksen emas.',
    swatch: 'linear-gradient(135deg, #0B1528 0%, #101D35 60%, #3C7892 100%)',
  },
  {
    id: 'light_manuscript',
    name: 'Light Archival Manuscript',
    badge: 'Terang',
    description: 'Latar kertas gading arsip dengan garis grid ilmiah halus & tipografi navy.',
    swatch: 'linear-gradient(135deg, #F6F7F5 0%, #E6ECEE 65%, #3C7892 100%)',
  },
  {
    id: 'editorial_photo',
    name: 'Editorial Photo + Overlay',
    badge: 'Foto',
    description: 'Foto/arsitektur arsip akademik dengan overlay gelap terkendali & grid tipis.',
    swatch: 'linear-gradient(135deg, #0A1222 0%, #1E3654 55%, #B49A68 100%)',
  },
]

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <div
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 rounded-full transition-colors ${
          checked ? 'bg-blue-600' : 'bg-slate-300'
        }`}
      >
        <div
          className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </div>
      <span className="text-sm font-medium text-slate-700">{label}</span>
    </label>
  )
}

function SkeletonCard() {
  return (
    <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] animate-pulse">
      <div className="h-5 w-40 bg-slate-200 rounded mb-6" />
      <div className="space-y-4">
        <div className="h-10 bg-slate-100 rounded-xl" />
        <div className="h-20 bg-slate-100 rounded-xl" />
      </div>
    </div>
  )
}

type Tab = 'sections' | 'builder'

export default function HomepagePage() {
  const [activeTab, setActiveTab] = useState<Tab>('sections')
  const [editLang, setEditLang] = useState<AppLang>('id')
  const [form, setForm] = useState<Partial<HomepageConfigData>>({})
  const [builderLayout, setBuilderLayout] = useState<PageBuilderLayout | null>(null)
  const [animReplayKey, setAnimReplayKey] = useState(0)

  const { data, isLoading } = useHomepageConfig()
  const mutation = useHomepageMutation()

  useEffect(() => {
    if (data) {
      setForm(data)
      setBuilderLayout((data.builder_layout as unknown as PageBuilderLayout) || null)
      if (data.builder_layout && data.builder_layout.blocks?.length > 0) {
        setActiveTab('builder')
      }
    }
  }, [data])

  const update = (key: keyof HomepageConfigData, value: unknown) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const sectionsConfig = form.sections_config as HomepageSectionsConfig | undefined
  const activeLocaleHero = sectionsConfig?.[editLang]?.hero

  const updateLocaleHero = (patch: Partial<HomepageLocaleSections['hero']>) => {
    if (!sectionsConfig) return
    const nextHero = { ...sectionsConfig[editLang].hero, ...patch }
    const nextSections: HomepageSectionsConfig = {
      ...sectionsConfig,
      [editLang]: {
        ...sectionsConfig[editLang],
        hero: nextHero,
      },
    }
    setForm((prev) => ({
      ...prev,
      sections_config: nextSections,
      ...(editLang === 'id'
        ? {
            hero_eyebrow: nextHero.eyebrow,
            hero_title: nextHero.title,
            hero_subtitle: nextHero.subtitle,
            hero_cta_label: nextHero.cta_label,
            hero_cta_url: nextHero.cta_url,
            hero_secondary_cta_label: nextHero.secondary_cta_label,
            hero_secondary_cta_url: nextHero.secondary_cta_url,
          }
        : {}),
    }))
  }

  async function handleSave() {
    try {
      const payload: Partial<HomepageConfigData> = {
        ...form,
        builder_layout: builderLayout as unknown as HomepageConfigData['builder_layout'],
      }
      await mutation.mutateAsync(payload)
      toast.success('Beranda disimpan & disinkronkan ke halaman publik')
    } catch {
      toast.error('Gagal menyimpan konfigurasi Beranda')
    }
  }

  const isSaving = mutation.isPending

  return (
    <div className="min-h-full bg-slate-50">
      {/* Page header */}
      <div className="border-b border-slate-200 bg-white px-5 py-4">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-bold tracking-[-0.03em] text-slate-900">
              Manajemen Beranda
            </h1>
            {data?.updated_at && (
              <p className="text-xs font-medium text-slate-600 mt-0.5">
                Terakhir diperbarui {format(new Date(data.updated_at), 'dd MMM yyyy HH:mm')}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            {activeTab === 'sections' && (
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-bold">
                <Globe size={14} className="mx-1.5 text-slate-500" />
                <button
                  type="button"
                  onClick={() => setEditLang('id')}
                  className={`rounded-lg px-2.5 py-1 transition-colors ${
                    editLang === 'id'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  ID
                </button>
                <button
                  type="button"
                  onClick={() => setEditLang('en')}
                  className={`rounded-lg px-2.5 py-1 transition-colors ${
                    editLang === 'en'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  EN
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || isLoading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              Simpan Perubahan
            </button>
          </div>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="border-b border-slate-200 bg-white px-5">
        <div className="mx-auto flex max-w-5xl">
          <button
            type="button"
            onClick={() => setActiveTab('sections')}
            className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'sections'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard size={15} />
            Konten Terstruktur (8 Section)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('builder')}
            className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'builder'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Blocks size={15} />
            Page Builder (Override)
            {builderLayout && builderLayout.blocks?.length > 0 && (
              <span className="rounded-full bg-emerald-600/10 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-600">
                Aktif
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Tab content */}
      <div className="mx-auto max-w-5xl px-5 py-8">
        {activeTab === 'sections' && (
          <div className="space-y-6">
            {isLoading ? (
              <>
                <SkeletonCard />
                <SkeletonCard />
              </>
            ) : (
              <>
                {builderLayout && builderLayout.blocks?.length > 0 && (
                  <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-medium text-amber-900">
                      Mode <strong>Page Builder</strong> sedang aktif ({builderLayout.blocks.length}{' '}
                      blok) dan menimpa tampilan 8 section di bawah pada halaman publik.
                    </p>
                    <button
                      type="button"
                      onClick={() => setBuilderLayout(null)}
                      className="rounded-xl bg-amber-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
                    >
                      Nonaktifkan Page Builder (Gunakan 8 Section)
                    </button>
                  </div>
                )}

                {/* Hero Section & Tampilan Latar */}
                <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <Sparkles size={18} className="text-slate-500 shrink-0" />
                      <h2
                        className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800 whitespace-nowrap truncate"
                        title="Hero Section & Tampilan Latar"
                      >
                        Hero Section &amp; Tampilan Latar ({editLang.toUpperCase()})
                      </h2>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {sectionsConfig && (
                        <Toggle
                          checked={sectionsConfig.visibility?.hero !== false}
                          onChange={(v) =>
                            update('sections_config', {
                              ...sectionsConfig,
                              visibility: {
                                ...sectionsConfig.visibility,
                                hero: v,
                              },
                            })
                          }
                          label={sectionsConfig.visibility?.hero !== false ? 'Tampil' : 'Tersembunyi'}
                        />
                      )}
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-emerald-600/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[-0.015em] text-emerald-600">
                        Tersinkron ke Publik
                      </span>
                    </div>
                  </div>

                  {/* Sticky Live Preview Mini */}
                  <div className="sticky top-0 z-20 -mx-6 px-6 pt-3 pb-4 bg-white/95 backdrop-blur-md border-b border-slate-100 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                          <Eye size={14} className="text-slate-500" />
                          Live Preview Hero ({editLang.toUpperCase()})
                        </span>
                        <span className="rounded-full bg-blue-600/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[-0.015em] text-blue-600">
                          {HERO_ANIMATION_PRESETS.find(
                            (a) =>
                              a.id ===
                              (form.hero_text_animation || HERO_VISUAL_DEFAULTS.hero_text_animation),
                          )?.label ?? 'Editorial Fade-Up'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAnimReplayKey((k) => k + 1)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-semibold tracking-[-0.015em] text-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors"
                      >
                        <RotateCcw size={13} />
                        Putar Ulang Animasi
                      </button>
                    </div>
                    <HeroSection config={form} lang={editLang} compact animationKey={animReplayKey} />
                  </div>

                  {/* Pemilih 3 Preset Latar */}
                  <div className="space-y-2.5">
                    <label className="block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                      Preset Gaya Latar Scientific Academic
                    </label>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {HERO_PRESETS.map((preset) => {
                        const active =
                          (form.hero_bg_preset || HERO_VISUAL_DEFAULTS.hero_bg_preset) ===
                          preset.id
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => update('hero_bg_preset', preset.id)}
                            className={`rounded-2xl border p-3.5 text-left transition-all ${
                              active
                                ? 'border-blue-600 bg-blue-600/5 ring-1 ring-blue-600'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div
                              className="mb-2.5 h-10 w-full rounded-xl border border-slate-200/70"
                              style={{ background: preset.swatch }}
                            />
                            <div className="flex items-center justify-between gap-2 min-w-0 mb-1">
                              <span
                                className="text-[13px] font-semibold tracking-[-0.02em] text-slate-800 whitespace-nowrap truncate"
                                title={preset.name}
                              >
                                {preset.name}
                              </span>
                              <span
                                className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[-0.015em] ${
                                  active
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {preset.badge}
                              </span>
                            </div>
                            <p className="text-[12px] font-medium leading-snug tracking-[-0.015em] text-slate-600">
                              {preset.description}
                            </p>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Kontrol Intensitas Grid, Overlay & Gambar Latar */}
                  <div className="grid grid-cols-1 gap-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                          Intensitas Grid Ilmiah
                        </label>
                        <span className="text-[12px] font-semibold tabular-nums text-slate-700">
                          {form.hero_grid_opacity ?? HERO_VISUAL_DEFAULTS.hero_grid_opacity}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={form.hero_grid_opacity ?? HERO_VISUAL_DEFAULTS.hero_grid_opacity}
                        onChange={(e) => update('hero_grid_opacity', Number(e.target.value))}
                        className="w-full accent-blue-600"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                          Opacity Overlay (Editorial Photo)
                        </label>
                        <span className="text-[12px] font-semibold tabular-nums text-slate-700">
                          {form.hero_overlay_opacity ?? HERO_VISUAL_DEFAULTS.hero_overlay_opacity}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={35}
                        max={90}
                        value={form.hero_overlay_opacity ?? HERO_VISUAL_DEFAULTS.hero_overlay_opacity}
                        onChange={(e) => update('hero_overlay_opacity', Number(e.target.value))}
                        className="w-full accent-blue-600"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-2">
                      <label className="block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                        Gambar Latar Hero (Opsional untuk Preset Editorial Photo)
                      </label>
                      <ImageUploader
                        value={form.hero_bg_image_id ?? null}
                        fallbackUrl={form.hero_bg_image_url ?? null}
                        onChange={(id, item) => {
                          update('hero_bg_image_id', id)
                          update(
                            'hero_bg_image_url',
                            item?.file_url ?? (id ? `/api/media/${id}/file` : ''),
                          )
                        }}
                        helperText="Unggah foto akademik atau pilih dari Pustaka Media"
                      />
                    </div>
                  </div>

                  {/* Kontrol Animasi Teks Hero */}
                  <div className="space-y-3 rounded-2xl bg-slate-50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                        Animasi Teks Hero
                      </label>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600 mr-1">
                          Kecepatan:
                        </span>
                        {HERO_ANIMATION_SPEEDS.map((sp) => {
                          const active =
                            (form.hero_text_animation_speed ||
                              HERO_VISUAL_DEFAULTS.hero_text_animation_speed) === sp.id
                          return (
                            <button
                              key={sp.id}
                              type="button"
                              onClick={() => {
                                update('hero_text_animation_speed', sp.id)
                                setAnimReplayKey((k) => k + 1)
                              }}
                              className={`rounded-lg px-2.5 py-1 text-[12px] font-semibold tracking-[-0.015em] transition-colors ${
                                active
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              {sp.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                      {HERO_ANIMATION_PRESETS.map((anim) => {
                        const active =
                          (form.hero_text_animation || HERO_VISUAL_DEFAULTS.hero_text_animation) ===
                          anim.id
                        return (
                          <button
                            key={anim.id}
                            type="button"
                            onClick={() => {
                              update('hero_text_animation', anim.id)
                              setAnimReplayKey((k) => k + 1)
                            }}
                            className={`rounded-xl border p-2.5 text-left transition-all ${
                              active
                                ? 'border-blue-600 bg-blue-600/5 ring-1 ring-blue-600'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div
                              className="text-[12px] font-semibold tracking-[-0.015em] text-slate-800 whitespace-nowrap truncate"
                              title={anim.label}
                            >
                              {anim.label}
                            </div>
                            <div className="mt-0.5 text-[11px] font-medium leading-tight tracking-[-0.015em] text-slate-600">
                              {anim.hint}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Konten Teks & CTA Hero (Bilingual) */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="label">Eyebrow / Badge Atas ({editLang.toUpperCase()})</label>
                        <input
                          type="text"
                          value={activeLocaleHero?.eyebrow ?? form.hero_eyebrow ?? ''}
                          onChange={(e) =>
                            activeLocaleHero
                              ? updateLocaleHero({ eyebrow: e.target.value })
                              : update('hero_eyebrow', e.target.value)
                          }
                          className="input"
                        />
                      </div>

                      <div className="flex items-end pb-2">
                        <Toggle
                          checked={
                            typeof form.hero_show_focus_panel === 'boolean'
                              ? form.hero_show_focus_panel
                              : HERO_VISUAL_DEFAULTS.hero_show_focus_panel
                          }
                          onChange={(v) => update('hero_show_focus_panel', v)}
                          label='Tampilkan Panel "Fokus Institusional"'
                        />
                      </div>
                    </div>

                    <div>
                      <label className="label">Judul Utama / Headline ({editLang.toUpperCase()})</label>
                      <input
                        type="text"
                        value={activeLocaleHero?.title ?? form.hero_title ?? ''}
                        onChange={(e) =>
                          activeLocaleHero
                            ? updateLocaleHero({ title: e.target.value })
                            : update('hero_title', e.target.value)
                        }
                        className="input"
                      />
                    </div>

                    <div>
                      <label className="label">Subjudul / Deskripsi ({editLang.toUpperCase()})</label>
                      <textarea
                        value={activeLocaleHero?.subtitle ?? form.hero_subtitle ?? ''}
                        onChange={(e) =>
                          activeLocaleHero
                            ? updateLocaleHero({ subtitle: e.target.value })
                            : update('hero_subtitle', e.target.value)
                        }
                        rows={3}
                        className="input resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="label">CTA Utama — Label ({editLang.toUpperCase()})</label>
                        <input
                          type="text"
                          value={activeLocaleHero?.cta_label ?? form.hero_cta_label ?? ''}
                          onChange={(e) =>
                            activeLocaleHero
                              ? updateLocaleHero({ cta_label: e.target.value })
                              : update('hero_cta_label', e.target.value)
                          }
                          className="input"
                        />
                      </div>

                      <div>
                        <label className="label">CTA Utama — URL</label>
                        <input
                          type="text"
                          value={activeLocaleHero?.cta_url ?? form.hero_cta_url ?? ''}
                          onChange={(e) =>
                            activeLocaleHero
                              ? updateLocaleHero({ cta_url: e.target.value })
                              : update('hero_cta_url', e.target.value)
                          }
                          className="input"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="label">CTA Sekunder — Label ({editLang.toUpperCase()})</label>
                        <input
                          type="text"
                          value={
                            activeLocaleHero?.secondary_cta_label ??
                            form.hero_secondary_cta_label ??
                            ''
                          }
                          onChange={(e) =>
                            activeLocaleHero
                              ? updateLocaleHero({ secondary_cta_label: e.target.value })
                              : update('hero_secondary_cta_label', e.target.value)
                          }
                          className="input"
                        />
                      </div>

                      <div>
                        <label className="label">CTA Sekunder — URL</label>
                        <input
                          type="text"
                          value={
                            activeLocaleHero?.secondary_cta_url ??
                            form.hero_secondary_cta_url ??
                            ''
                          }
                          onChange={(e) =>
                            activeLocaleHero
                              ? updateLocaleHero({ secondary_cta_url: e.target.value })
                              : update('hero_secondary_cta_url', e.target.value)
                          }
                          className="input"
                        />
                      </div>
                    </div>

                    {/* Focus Panel Items */}
                    {activeLocaleHero && (
                      <div className="rounded-2xl bg-slate-50 p-4 space-y-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="label">Judul Panel Fokus ({editLang.toUpperCase()})</label>
                            <input
                              type="text"
                              value={activeLocaleHero.focus_panel_title}
                              onChange={(e) =>
                                updateLocaleHero({ focus_panel_title: e.target.value })
                              }
                              className="input"
                            />
                          </div>
                          <div>
                            <label className="label">Badge Panel Fokus</label>
                            <input
                              type="text"
                              value={activeLocaleHero.focus_panel_badge}
                              onChange={(e) =>
                                updateLocaleHero({ focus_panel_badge: e.target.value })
                              }
                              className="input"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="label mb-0">Baris Data Panel Fokus</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateLocaleHero({
                                focus_items: [
                                  ...activeLocaleHero.focus_items,
                                  { label: '', value: '' },
                                ],
                              })
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                          >
                            <Plus size={14} /> Tambah Baris
                          </button>
                        </div>

                        {activeLocaleHero.focus_items.map((row, idx) => (
                          <div key={idx} className="flex gap-2">
                            <input
                              type="text"
                              value={row.label}
                              onChange={(e) => {
                                const next = [...activeLocaleHero.focus_items]
                                next[idx] = { ...row, label: e.target.value }
                                updateLocaleHero({ focus_items: next })
                              }}
                              placeholder="Label"
                              className="input w-1/3"
                            />
                            <input
                              type="text"
                              value={row.value}
                              onChange={(e) => {
                                const next = [...activeLocaleHero.focus_items]
                                next[idx] = { ...row, value: e.target.value }
                                updateLocaleHero({ focus_items: next })
                              }}
                              placeholder="Nilai"
                              className="input flex-1"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateLocaleHero({
                                  focus_items: activeLocaleHero.focus_items.filter(
                                    (_, i) => i !== idx,
                                  ),
                                })
                              }
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Konten Dinamis Frontpage: 10 Opsi Layout Berita/Blog, Promo & Agenda */}
                {sectionsConfig && (
                  <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <LayoutDashboard size={18} className="text-slate-500 shrink-0" />
                        <h2
                          className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800 whitespace-nowrap truncate"
                          title="Konten Dinamis Frontpage (Promo, 10 Layout Berita & Agenda)"
                        >
                          Konten Dinamis Frontpage (Promo, 10 Layout Berita &amp; Agenda)
                        </h2>
                      </div>
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-emerald-600/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[-0.015em] text-emerald-600">
                        Prominent di Bawah Hero
                      </span>
                    </div>

                    {/* 1. Pemilih 10 Opsi Layout Berita & Blog (Frontpage) */}
                    <div className="space-y-3 rounded-2xl bg-slate-50 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                          10 Opsi Layout Berita &amp; Blog di Frontpage
                        </label>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                            Layout Halaman /blog &amp; /news:
                          </span>
                          <select
                            value={
                              sectionsConfig.layout?.listing_news_layout || 'horizontal_list'
                            }
                            onChange={(e) =>
                              update('sections_config', {
                                ...sectionsConfig,
                                layout: {
                                  ...sectionsConfig.layout,
                                  listing_news_layout: e.target.value as NewsLayoutMode,
                                },
                              })
                            }
                            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
                          >
                            {NEWS_LAYOUT_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                        {NEWS_LAYOUT_OPTIONS.map((opt) => {
                          const currentLayout =
                            sectionsConfig.layout?.frontpage_news_layout || 'editorial_magazine'
                          const active = currentLayout === opt.id
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                update('sections_config', {
                                  ...sectionsConfig,
                                  layout: {
                                    ...sectionsConfig.layout,
                                    frontpage_news_layout: opt.id,
                                  },
                                })
                              }
                              className={`rounded-xl border p-2.5 text-left transition-all ${
                                active
                                  ? 'border-blue-600 bg-blue-600/5 ring-1 ring-blue-600'
                                  : 'border-slate-200 bg-white hover:border-slate-300'
                              }`}
                            >
                              <div
                                className="text-[12px] font-semibold tracking-[-0.015em] text-slate-800 whitespace-nowrap truncate"
                                title={opt.label}
                              >
                                {opt.label}
                              </div>
                              <div className="mt-0.5 text-[11px] font-medium leading-tight tracking-[-0.015em] text-slate-600">
                                {opt.hint}
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* 2. Editor Promo / Pengumuman Unggulan (Bilingual) */}
                    {(() => {
                      const promo: HomepagePromoSection = sectionsConfig[editLang]?.promo ?? {
                        badge: editLang === 'en' ? 'Institutional Program' : 'Program Khusus',
                        period_label:
                          editLang === 'en'
                            ? 'Open for 2026–2027 Cohort'
                            : 'Terbuka untuk Periode 2026–2027',
                        title:
                          editLang === 'en'
                            ? 'IamJOS v1.1 LTS Multi-Journal Migration & Onboarding Program'
                            : 'Program Migrasi & Pendampingan Infrastruktur Multi-Jurnal IamJOS v1.1 LTS',
                        description:
                          editLang === 'en'
                            ? 'Dedicated technical onboarding, OJS SQL migration assistance, and editorial workflow governance setup.'
                            : 'Pendampingan teknis implementasi, migrasi data OJS SQL, dan penataan tata kelola alur editorial.',
                        cta_label: editLang === 'en' ? 'Apply for Program' : 'Ajukan Program',
                        cta_url: '#demonstration',
                        image_id: null,
                        image_url: null,
                      }
                      const updatePromo = (patch: Partial<HomepagePromoSection>) =>
                        update('sections_config', {
                          ...sectionsConfig,
                          [editLang]: {
                            ...sectionsConfig[editLang],
                            promo: { ...promo, ...patch },
                          },
                        })

                      return (
                        <div className="space-y-4 rounded-2xl border border-slate-200/80 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-800">
                              Blok Promo / Pengumuman Unggulan ({editLang.toUpperCase()})
                            </span>
                            <Toggle
                              checked={sectionsConfig.visibility?.promo !== false}
                              onChange={(v) =>
                                update('sections_config', {
                                  ...sectionsConfig,
                                  visibility: { ...sectionsConfig.visibility, promo: v },
                                })
                              }
                              label={
                                sectionsConfig.visibility?.promo !== false
                                  ? 'Tampil'
                                  : 'Tersembunyi'
                              }
                            />
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label className="label">Badge Promo</label>
                              <input
                                type="text"
                                value={promo.badge}
                                onChange={(e) => updatePromo({ badge: e.target.value })}
                                className="input"
                              />
                            </div>
                            <div>
                              <label className="label">Label Periode / Keterangan</label>
                              <input
                                type="text"
                                value={promo.period_label}
                                onChange={(e) => updatePromo({ period_label: e.target.value })}
                                className="input"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="label">Judul Promo / Pengumuman</label>
                              <input
                                type="text"
                                value={promo.title}
                                onChange={(e) => updatePromo({ title: e.target.value })}
                                className="input"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="label">Deskripsi Singkat</label>
                              <textarea
                                rows={2}
                                value={promo.description}
                                onChange={(e) => updatePromo({ description: e.target.value })}
                                className="input"
                              />
                            </div>
                            <div>
                              <label className="label">Label Tombol CTA</label>
                              <input
                                type="text"
                                value={promo.cta_label}
                                onChange={(e) => updatePromo({ cta_label: e.target.value })}
                                className="input"
                              />
                            </div>
                            <div>
                              <label className="label">URL Tujuan CTA</label>
                              <input
                                type="text"
                                value={promo.cta_url}
                                onChange={(e) => updatePromo({ cta_url: e.target.value })}
                                className="input"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="label">Gambar Promo (Opsional)</label>
                              <ImageUploader
                                value={promo.image_id ?? null}
                                fallbackUrl={promo.image_url ?? null}
                                onChange={(id, item) =>
                                  updatePromo({
                                    image_id: id,
                                    image_url:
                                      item?.file_url ?? (id ? `/api/media/${id}/file` : ''),
                                  })
                                }
                                helperText="Unggah visual promo atau pilih dari Pustaka Media"
                              />
                            </div>
                          </div>
                        </div>
                      )
                    })()}

                    {/* 3. Editor Agenda Mendatang (Bilingual) */}
                    {(() => {
                      const agenda: HomepageAgendaSection = sectionsConfig[editLang]?.agenda ?? {
                        eyebrow:
                          editLang === 'en' ? 'UPCOMING AGENDA' : 'AGENDA & KEGIATAN MENDATANG',
                        title:
                          editLang === 'en'
                            ? 'Workshops, Clinics & Briefings'
                            : 'Lokakarya, Klinik Editorial & Sesi Pengenalan',
                        subtitle:
                          editLang === 'en'
                            ? 'Join structured institutional sessions covering architecture, metadata discipline, and editorial operations.'
                            : 'Ikuti sesi terarah seputar arsitektur sistem, disiplin metadata ilmiah, dan tata kelola kantor editorial.',
                        cta_text:
                          editLang === 'en' ? 'View all events →' : 'Lihat semua agenda →',
                      }
                      const updateAgenda = (patch: Partial<HomepageAgendaSection>) =>
                        update('sections_config', {
                          ...sectionsConfig,
                          [editLang]: {
                            ...sectionsConfig[editLang],
                            agenda: { ...agenda, ...patch },
                          },
                        })

                      return (
                        <div className="space-y-4 rounded-2xl border border-slate-200/80 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-800">
                              Blok Agenda Mendatang ({editLang.toUpperCase()})
                            </span>
                            <Toggle
                              checked={sectionsConfig.visibility?.agenda !== false}
                              onChange={(v) =>
                                update('sections_config', {
                                  ...sectionsConfig,
                                  visibility: { ...sectionsConfig.visibility, agenda: v },
                                })
                              }
                              label={
                                sectionsConfig.visibility?.agenda !== false
                                  ? 'Tampil'
                                  : 'Tersembunyi'
                              }
                            />
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label className="label">Eyebrow Agenda</label>
                              <input
                                type="text"
                                value={agenda.eyebrow}
                                onChange={(e) => updateAgenda({ eyebrow: e.target.value })}
                                className="input"
                              />
                            </div>
                            <div>
                              <label className="label">Teks Tautan Semua Agenda</label>
                              <input
                                type="text"
                                value={agenda.cta_text}
                                onChange={(e) => updateAgenda({ cta_text: e.target.value })}
                                className="input"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="label">Judul Section Agenda</label>
                              <input
                                type="text"
                                value={agenda.title}
                                onChange={(e) => updateAgenda({ title: e.target.value })}
                                className="input"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="label">Subjudul Agenda</label>
                              <input
                                type="text"
                                value={agenda.subtitle}
                                onChange={(e) => updateAgenda({ subtitle: e.target.value })}
                                className="input"
                              />
                            </div>
                          </div>
                        </div>
                      )
                    })()}
                  </div>
                )}

                {/* Sections 2-8 Editor */}
                {sectionsConfig && (
                  <HomepageSectionsEditor
                    sectionsConfig={sectionsConfig}
                    editLang={editLang}
                    onChange={(next) => update('sections_config', next)}
                  />
                )}
              </>
            )}
          </div>
        )}

        {activeTab === 'builder' && (
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-800">Page Builder (Override)</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Susun blok drag-and-drop untuk menimpa tampilan 8 section terstruktur di Beranda.
                  Kosongkan blok untuk kembali ke tampilan 8 section terstruktur.
                </p>
              </div>
              {builderLayout && builderLayout.blocks?.length > 0 && (
                <button
                  type="button"
                  onClick={() => setBuilderLayout(null)}
                  className="rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                >
                  Kosongkan Page Builder
                </button>
              )}
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
              <PageBuilder layout={builderLayout} onChange={setBuilderLayout} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
