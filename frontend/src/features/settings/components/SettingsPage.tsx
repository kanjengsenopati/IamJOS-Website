import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Globe, Layout, Loader2, Save, Settings as SettingsIcon, ShieldAlert } from 'lucide-react'
import {
  EMPTY_SITE_SETTINGS,
  settingsService,
  type SiteSettingsData,
} from '../services/settingsService'
import type { AppLang } from '@/i18n'

export default function SettingsPage() {
  const qc = useQueryClient()
  const [editLang, setEditLang] = useState<AppLang>('id')
  const [form, setForm] = useState<SiteSettingsData>(EMPTY_SITE_SETTINGS)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: settingsService.get,
  })

  useEffect(() => {
    if (data) setForm({ ...EMPTY_SITE_SETTINGS, ...data })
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

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    mutation.mutate(form)
  }

  return (
    <div className="min-h-full bg-slate-50 px-5 py-6">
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
