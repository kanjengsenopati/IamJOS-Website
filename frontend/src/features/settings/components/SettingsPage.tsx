import { lazy, Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  Globe,
  Home,
  Image as ImageIcon,
  Layout,
  Loader2,
  Navigation,
  Save,
  Settings as SettingsIcon,
  ShieldAlert,
  Trash2,
} from 'lucide-react'
import {
  DEFAULT_FOOTER_PARTNERS,
  EMPTY_SITE_SETTINGS,
  settingsService,
  type FooterPartnerItem,
  type SiteSettingsData,
} from '../services/settingsService'
import type { AppLang } from '@/i18n'
import { MediaPicker } from '@/shared/components/ui/MediaPicker'
import { resolveMediaUrl } from '@/shared/utils/mediaUrl'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'
import { useAuthStore } from '@/store/authStore'
import { getPrimaryRole } from '@/shared/types'

const HomepagePage = lazy(() => import('@/features/homepage/components/HomepagePage'))
const MenusPage = lazy(() => import('@/features/menus/components/MenusPage'))

type SettingsTab = 'umum' | 'beranda' | 'navigasi'

function normalizePartners(items?: FooterPartnerItem[]): FooterPartnerItem[] {
  return [0, 1, 2, 3].map((idx) => ({
    name: items?.[idx]?.name ?? DEFAULT_FOOTER_PARTNERS[idx].name,
    logo_url: items?.[idx]?.logo_url ?? '',
    link_url: items?.[idx]?.link_url ?? '',
    enabled: items?.[idx]?.enabled ?? true,
  }))
}

function GeneralSettingsTab() {
  const qc = useQueryClient()
  const [editLang, setEditLang] = useState<AppLang>('id')
  const [form, setForm] = useState<SiteSettingsData>(EMPTY_SITE_SETTINGS)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: settingsService.get,
  })

  useEffect(() => {
    if (data) {
      setForm({
        ...EMPTY_SITE_SETTINGS,
        ...data,
        footer_partners: normalizePartners(data.footer_partners),
      })
    }
  }, [data])

  const mutation = useMutation({
    mutationFn: settingsService.update,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-settings'] })
      qc.invalidateQueries({ queryKey: ['public-settings'] })
      toast.success('Pengaturan situs disimpan & disinkronkan ke halaman publik')
    },
    onError: () => toast.error('Gagal menyimpan pengaturan situs'),
  })

  const updateField = <K extends keyof SiteSettingsData>(key: K, val: SiteSettingsData[K]) =>
    setForm((prev) => ({ ...prev, [key]: val }))

  const updatePartner = (index: number, patch: Partial<FooterPartnerItem>) => {
    setForm((prev) => {
      const next = normalizePartners(prev.footer_partners)
      next[index] = { ...next[index], ...patch }
      return { ...prev, footer_partners: next }
    })
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    mutation.mutate(form)
  }

  return (
    <div className="min-h-full bg-slate-50 px-1 py-2">
      <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-bold tracking-[-0.03em] text-slate-900">
              Pengaturan Sistem
            </h1>
            <p className="mt-0.5 text-[14px] font-medium tracking-[-0.015em] text-slate-700">
              Konfigurasi identitas, CTA Header, Footer, dan metadata bilingual (ID &amp; EN) yang tersinkron ke situs publik.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 text-xs font-bold">
              <Globe size={14} className="mx-1.5 text-slate-500" />
              <button
                type="button"
                onClick={() => setEditLang('id')}
                className={`rounded-lg px-2.5 py-1 transition-colors ${
                  editLang === 'id' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setEditLang('en')}
                className={`rounded-lg px-2.5 py-1 transition-colors ${
                  editLang === 'en' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="submit"
              disabled={mutation.isPending || isLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold tracking-[-0.015em] text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {mutation.isPending ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              Simpan Pengaturan
            </button>
          </div>
        </div>

        {/* Identitas Situs */}
        <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-5">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <SettingsIcon size={18} className="text-slate-500 shrink-0" />
              <h2
                className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800 whitespace-nowrap truncate"
                title="Identitas & Metadata Situs"
              >
                Identitas &amp; Metadata Situs ({editLang.toUpperCase()})
              </h2>
            </div>
            <span className="shrink-0 rounded-full bg-emerald-600/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[-0.015em] text-emerald-600">
              Sinkron Header &amp; Footer
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                Nama Situs / Brand * (Global)
              </label>
              <input
                type="text"
                required
                value={form.site_name}
                onChange={(e) => updateField('site_name', e.target.value)}
                placeholder="IamJOS"
                className="input"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                Tagline / Subjudul Header ({editLang.toUpperCase()})
              </label>
              <input
                type="text"
                value={editLang === 'id' ? form.site_tagline : form.site_tagline_en}
                onChange={(e) =>
                  updateField(editLang === 'id' ? 'site_tagline' : 'site_tagline_en', e.target.value)
                }
                placeholder={editLang === 'id' ? 'Infrastruktur Penerbitan Ilmiah' : 'Scholarly Infrastructure'}
                className="input"
              />
            </div>
          </div>

          {/* Main Logo Website (Header & Footer) */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <label className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600 whitespace-nowrap truncate">
                Main Logo Website (Header Top Kiri &amp; Footer Kiri)
              </label>
              <span className="shrink-0 text-[12px] font-medium tracking-[-0.015em] text-slate-600">
                Kosong = fallback monogram {(form.site_name || 'IJ').slice(0, 2).toUpperCase()}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-[#101D35] p-2">
                {form.site_logo_url ? (
                  <img
                    src={form.site_logo_url}
                    alt={form.site_name || 'Site Logo'}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="font-serif text-base font-semibold text-[#F6F7F5]">
                    {(form.site_name || 'IJ').slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex-1 space-y-2 min-w-0">
                <input
                  type="text"
                  value={form.site_logo_url}
                  onChange={(e) => updateField('site_logo_url', e.target.value)}
                  placeholder="https://... atau pilih dari Media Library"
                  className="input"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <MediaPicker
                    compact
                    triggerLabel="Pilih / Upload Logo"
                    onChange={(media) => {
                      const url = resolveMediaUrl(media) || media?.file_url || ''
                      if (url) updateField('site_logo_url', url)
                    }}
                  />
                  {form.site_logo_url && (
                    <button
                      type="button"
                      onClick={() => updateField('site_logo_url', '')}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold tracking-[-0.015em] text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 size={14} />
                      <span>Hapus Logo</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
              Deskripsi SEO &amp; Ringkasan Footer ({editLang.toUpperCase()})
            </label>
            <textarea
              rows={3}
              value={editLang === 'id' ? form.site_description : form.site_description_en}
              onChange={(e) =>
                updateField(
                  editLang === 'id' ? 'site_description' : 'site_description_en',
                  e.target.value,
                )
              }
              className="input resize-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                Email Kontak Institusi (Global)
              </label>
              <input
                type="email"
                value={form.contact_email}
                onChange={(e) => updateField('contact_email', e.target.value)}
                placeholder="editorial@iamjos.org"
                className="input"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                Teks Hak Cipta Footer ({editLang.toUpperCase()})
              </label>
              <input
                type="text"
                value={editLang === 'id' ? form.footer_copyright : form.footer_copyright_en}
                onChange={(e) =>
                  updateField(
                    editLang === 'id' ? 'footer_copyright' : 'footer_copyright_en',
                    e.target.value,
                  )
                }
                className="input"
              />
            </div>
          </div>
        </div>

        {/* Header CTA & Footer Kolom */}
        <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-5">
          <div className="flex items-center gap-2 min-w-0">
            <Layout size={18} className="text-slate-500 shrink-0" />
            <h2
              className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800 whitespace-nowrap truncate"
              title="Tombol CTA Header & Label Kolom Footer"
            >
              CTA Header &amp; Label Kolom Footer ({editLang.toUpperCase()})
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                Label Tombol CTA Header ({editLang.toUpperCase()})
              </label>
              <input
                type="text"
                value={editLang === 'id' ? form.header_cta_label : form.header_cta_label_en}
                onChange={(e) =>
                  updateField(
                    editLang === 'id' ? 'header_cta_label' : 'header_cta_label_en',
                    e.target.value,
                  )
                }
                className="input"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                URL Tombol CTA Header (Global)
              </label>
              <input
                type="text"
                value={form.header_cta_url}
                onChange={(e) => updateField('header_cta_url', e.target.value)}
                placeholder="/#demonstration"
                className="input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                Judul Kolom Footer 1 ({editLang.toUpperCase()})
              </label>
              <input
                type="text"
                value={
                  editLang === 'id' ? form.footer_platform_title : form.footer_platform_title_en
                }
                onChange={(e) =>
                  updateField(
                    editLang === 'id' ? 'footer_platform_title' : 'footer_platform_title_en',
                    e.target.value,
                  )
                }
                className="input"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                Judul Kolom Footer 2 ({editLang.toUpperCase()})
              </label>
              <input
                type="text"
                value={
                  editLang === 'id'
                    ? form.footer_publications_title
                    : form.footer_publications_title_en
                }
                onChange={(e) =>
                  updateField(
                    editLang === 'id'
                      ? 'footer_publications_title'
                      : 'footer_publications_title_en',
                    e.target.value,
                  )
                }
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
              Catatan Transparansi Footer ({editLang.toUpperCase()})
            </label>
            <input
              type="text"
              value={editLang === 'id' ? form.footer_disclaimer : form.footer_disclaimer_en}
              onChange={(e) =>
                updateField(
                  editLang === 'id' ? 'footer_disclaimer' : 'footer_disclaimer_en',
                  e.target.value,
                )
              }
              className="input"
            />
          </div>
        </div>

        {/* 4 Logo Partners Footer */}
        <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-5">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <ImageIcon size={18} className="text-slate-500 shrink-0" />
              <h2
                className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800 whitespace-nowrap truncate"
                title="Logo Partners Footer (4 Slot)"
              >
                Logo Partners Footer (4 Slot)
              </h2>
            </div>
            <span className="shrink-0 rounded-full bg-emerald-600/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[-0.015em] text-emerald-600">
              Sinkron Footer Kiri
            </span>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
              Judul Seksi Partner ({editLang.toUpperCase()})
            </label>
            <input
              type="text"
              value={
                editLang === 'id' ? form.footer_partners_title : form.footer_partners_title_en
              }
              onChange={(e) =>
                updateField(
                  editLang === 'id' ? 'footer_partners_title' : 'footer_partners_title_en',
                  e.target.value,
                )
              }
              placeholder={editLang === 'id' ? 'Mitra & Dukungan Ekosistem' : 'Ecosystem Partners'}
              className="input"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {normalizePartners(form.footer_partners).map((partner, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600 whitespace-nowrap truncate">
                    Slot Partner #{idx + 1}
                  </span>
                  <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
                    <span className="text-[12px] font-medium tracking-[-0.015em] text-slate-600">
                      {partner.enabled ? 'Aktif' : 'Nonaktif'}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={partner.enabled}
                      onClick={() => updatePartner(idx, { enabled: !partner.enabled })}
                      className={`relative h-5 w-9 rounded-full transition-colors ${
                        partner.enabled ? 'bg-blue-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          partner.enabled ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-[#101D35] p-1.5">
                    {partner.logo_url ? (
                      <img
                        src={partner.logo_url}
                        alt={partner.name || `Partner ${idx + 1}`}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <ImageIcon size={16} className="text-slate-500" />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <MediaPicker
                      compact
                      triggerLabel="Pilih Media"
                      onChange={(media) => {
                        const url = resolveMediaUrl(media) || media?.file_url || ''
                        if (url) updatePartner(idx, { logo_url: url })
                      }}
                    />
                    {partner.logo_url && (
                      <button
                        type="button"
                        onClick={() => updatePartner(idx, { logo_url: '' })}
                        className="rounded-xl border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 transition-colors"
                        title="Hapus Logo Partner"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    value={partner.name}
                    onChange={(e) => updatePartner(idx, { name: e.target.value })}
                    placeholder={`Nama Partner ${idx + 1} (untuk tooltip/alt)`}
                    className="input"
                  />
                  <input
                    type="text"
                    value={partner.logo_url}
                    onChange={(e) => updatePartner(idx, { logo_url: e.target.value })}
                    placeholder="URL Logo Partner (atau pilih Media)"
                    className="input"
                  />
                  <input
                    type="text"
                    value={partner.link_url}
                    onChange={(e) => updatePartner(idx, { link_url: e.target.value })}
                    placeholder="URL Tautan Partner (opsional, https://...)"
                    className="input"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mode Pemeliharaan */}
        <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <ShieldAlert size={18} className="text-slate-500 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h2 className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800 whitespace-nowrap truncate">
                  Mode Pemeliharaan (Maintenance Notice)
                </h2>
                <p className="mt-1 text-[13px] font-medium tracking-[-0.015em] text-slate-600">
                  Menampilkan pita pemberitahuan pemeliharaan terjadwal di bagian atas halaman publik.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={form.maintenance_mode}
              onClick={() => updateField('maintenance_mode', !form.maintenance_mode)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                form.maintenance_mode ? 'bg-blue-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  form.maintenance_mode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
              Pesan Pita Pemeliharaan ({editLang.toUpperCase()})
            </label>
            <input
              type="text"
              value={editLang === 'id' ? form.maintenance_message : form.maintenance_message_en}
              onChange={(e) =>
                updateField(
                  editLang === 'id' ? 'maintenance_message' : 'maintenance_message_en',
                  e.target.value,
                )
              }
              className="input"
            />
          </div>
        </div>
      </form>
    </div>
  )
}

export default function SettingsPage() {
  const { user } = useAuthStore()
  const primaryRole = user ? getPrimaryRole(user) : null
  const isSuperAdmin = primaryRole === 'super_admin'

  const [searchParams, setSearchParams] = useSearchParams()
  const rawTab = searchParams.get('tab') as SettingsTab | null

  const availableTabs: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
    ...(isSuperAdmin ? [{ id: 'umum' as const, label: 'Umum', icon: SettingsIcon }] : []),
    { id: 'beranda', label: 'Beranda', icon: Home },
    { id: 'navigasi', label: 'Navigasi', icon: Navigation },
  ]

  const defaultTab: SettingsTab = isSuperAdmin ? 'umum' : 'beranda'
  const activeTab: SettingsTab =
    rawTab && availableTabs.some((t) => t.id === rawTab) ? rawTab : defaultTab

  const handleTabChange = (tab: SettingsTab) => {
    setSearchParams({ tab }, { replace: true })
  }

  return (
    <div className="space-y-6">
      {/* Unified Settings Tab Bar */}
      <div className="mx-auto max-w-7xl">
        <div className="rounded-[24px] bg-white p-2 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Tab Pengaturan">
            {availableTabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleTabChange(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold tracking-[-0.015em] transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon size={16} className="shrink-0" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
          <span className="hidden sm:inline-flex items-center rounded-full bg-emerald-600/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[-0.015em] text-emerald-600 mr-2">
            Pusat Pengaturan Situs
          </span>
        </div>
      </div>

      {/* Active Tab Content */}
      <Suspense
        fallback={
          <div className="flex min-h-[40vh] items-center justify-center">
            <LoadingSpinner size="lg" />
          </div>
        }
      >
        {activeTab === 'umum' && isSuperAdmin && <GeneralSettingsTab />}
        {activeTab === 'beranda' && <HomepagePage />}
        {activeTab === 'navigasi' && <MenusPage />}
      </Suspense>
    </div>
  )
}
