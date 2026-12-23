import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Copy, Check, Loader2, Pencil, Plus, Tag, Trash2, X } from 'lucide-react'
import {
  docsService,
  type ProductVersionData,
  type VersionStatus,
} from '../services/docsService'

const EMPTY_FORM: Partial<ProductVersionData> = {
  version: '',
  label: '',
  status: 'current',
  is_default: false,
  released_at: new Date().toISOString().slice(0, 10),
  summary_id: '',
  summary_en: '',
  changelog_id: '',
  changelog_en: '',
  download_url: '',
  upgrade_guide_url: '',
  sort_order: 1,
  is_published: true,
}

export default function AdminVersionsPage() {
  const qc = useQueryClient()
  const [form, setForm] = useState<Partial<ProductVersionData>>(EMPTY_FORM)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [langTab, setLangTab] = useState<'id' | 'en'>('id')
  const [cloneSourceMap, setCloneSourceMap] = useState<Record<number, number>>({})

  const { data: versions = [], isLoading } = useQuery({
    queryKey: ['admin-versions'],
    queryFn: docsService.listVersions,
  })

  const invalidateAll = () => {
    qc.invalidateQueries({ queryKey: ['admin-versions'] })
    qc.invalidateQueries({ queryKey: ['public-versions'] })
    qc.invalidateQueries({ queryKey: ['public-docs-hub'] })
    qc.invalidateQueries({ queryKey: ['admin-doc-guides'] })
  }

  const createMut = useMutation({
    mutationFn: docsService.createVersion,
    onSuccess: () => {
      invalidateAll()
      resetForm()
      toast.success('Versi rilis berhasil ditambahkan')
    },
    onError: () => toast.error('Gagal menambahkan versi rilis (pastikan kode versi unik)'),
  })

  const updateMut = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<ProductVersionData> }) =>
      docsService.updateVersion(id, payload),
    onSuccess: () => {
      invalidateAll()
      resetForm()
      toast.success('Versi rilis berhasil diperbarui')
    },
    onError: () => toast.error('Gagal memperbarui versi rilis'),
  })

  const deleteMut = useMutation({
    mutationFn: docsService.deleteVersion,
    onSuccess: () => {
      invalidateAll()
      toast.success('Versi rilis berhasil dihapus')
    },
    onError: () => toast.error('Gagal menghapus versi rilis'),
  })

  const cloneMut = useMutation({
    mutationFn: ({ targetId, sourceId }: { targetId: number; sourceId: number }) =>
      docsService.cloneDocsToVersion(targetId, sourceId, false),
    onSuccess: (res) => {
      invalidateAll()
      toast.success(res.message || 'Dokumentasi berhasil diduplikasi')
    },
    onError: () => toast.error('Gagal menduplikasi dokumentasi'),
  })

  function resetForm() {
    setForm(EMPTY_FORM)
    setEditingId(null)
  }

  function startEdit(v: ProductVersionData) {
    setEditingId(v.id)
    setForm({
      version: v.version,
      label: v.label,
      status: v.status,
      is_default: v.is_default,
      released_at: v.released_at || '',
      summary_id: v.summary_id || '',
      summary_en: v.summary_en || '',
      changelog_id: v.changelog_id || '',
      changelog_en: v.changelog_en || '',
      download_url: v.download_url || '',
      upgrade_guide_url: v.upgrade_guide_url || '',
      sort_order: v.sort_order,
      is_published: v.is_published,
    })
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.version?.trim() || !form.label?.trim()) return
    if (editingId) {
      updateMut.mutate({ id: editingId, payload: form })
    } else {
      createMut.mutate(form)
    }
  }

  const isBusy = createMut.isPending || updateMut.isPending

  return (
    <div className="min-h-full bg-slate-50 px-5 py-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-bold tracking-[-0.03em] text-slate-900">
              Versi Rilis &amp; Changelog
            </h1>
            <p className="mt-0.5 text-[14px] font-medium tracking-[-0.015em] text-slate-700">
              Kelola versi rilis IamJOS (tampil di /releases &amp; Version Switcher /docs) serta duplikasi dokumentasi antar versi.
            </p>
          </div>
          <span className="rounded-full bg-emerald-600/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[-0.015em] text-emerald-600">
            {versions.length} Versi Terdaftar
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Form Tambah / Edit Versi */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-4 self-start"
          >
            <div className="flex items-center justify-between gap-2 min-w-0">
              <h2 className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800 whitespace-nowrap truncate">
                {editingId ? 'Edit Versi Rilis' : 'Tambah Versi Baru'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-slate-600 hover:text-slate-900 shrink-0"
                >
                  <X size={14} />
                  Batal
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                  Kode Versi *
                </label>
                <input
                  type="text"
                  required
                  value={form.version ?? ''}
                  onChange={(e) => setForm({ ...form, version: e.target.value })}
                  placeholder="mis. v1.2"
                  className="input font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                  Status
                </label>
                <select
                  value={form.status ?? 'current'}
                  onChange={(e) => setForm({ ...form, status: e.target.value as VersionStatus })}
                  className="input text-xs"
                >
                  <option value="current">Current Release</option>
                  <option value="lts">LTS Stabil</option>
                  <option value="beta">Beta / Pratinjau</option>
                  <option value="legacy">Legacy / Arsip</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                  Label Tampilan *
                </label>
                <input
                  type="text"
                  required
                  value={form.label ?? ''}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  placeholder="IamJOS v1.2 (Current)"
                  className="input text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                  Tanggal Rilis
                </label>
                <input
                  type="date"
                  value={form.released_at ?? ''}
                  onChange={(e) => setForm({ ...form, released_at: e.target.value })}
                  className="input text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.is_default)}
                  onChange={(e) => setForm({ ...form, is_default: e.target.checked })}
                  className="accent-blue-600"
                />
                Jadikan Versi Default (/docs)
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.is_published)}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  className="accent-blue-600"
                />
                Publikasikan
              </label>
            </div>

            {/* Bilingual Tabs */}
            <div className="flex items-center gap-1.5 border-b border-slate-100 pb-2">
              {(['id', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLangTab(code)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                    langTab === code
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {code === 'id' ? 'Bahasa Indonesia' : 'English'}
                </button>
              ))}
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                Ringkasan Rilis ({langTab.toUpperCase()})
              </label>
              <textarea
                rows={2}
                value={langTab === 'id' ? form.summary_id ?? '' : form.summary_en ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    [langTab === 'id' ? 'summary_id' : 'summary_en']: e.target.value,
                  })
                }
                placeholder="Ringkasan singkat fitur utama rilis ini..."
                className="input resize-none text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                Catatan Rilis / Changelog HTML ({langTab.toUpperCase()})
              </label>
              <textarea
                rows={5}
                value={langTab === 'id' ? form.changelog_id ?? '' : form.changelog_en ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    [langTab === 'id' ? 'changelog_id' : 'changelog_en']: e.target.value,
                  })
                }
                placeholder="<ul><li><strong>Ditambahkan:</strong> ...</li></ul>"
                className="input font-mono text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isBusy ? (
                <Loader2 size={16} className="animate-spin" />
              ) : editingId ? (
                <Check size={16} />
              ) : (
                <Plus size={16} />
              )}
              {editingId ? 'Simpan Perubahan Versi' : 'Tambah Versi Rilis'}
            </button>
          </form>

          {/* Daftar Versi & Clone Docs */}
          <div className="lg:col-span-7 rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-4">
            <div className="flex items-center gap-2">
              <Tag size={18} className="text-slate-500" />
              <h2 className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800">
                Daftar Versi Produk
              </h2>
            </div>

            {isLoading ? (
              <div className="py-12 text-center text-sm font-medium text-slate-600">
                Memuat versi rilis...
              </div>
            ) : versions.length === 0 ? (
              <div className="py-12 text-center text-sm font-medium text-slate-600">
                Belum ada versi rilis.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {versions.map((v) => {
                  const otherVersions = versions.filter((o) => o.id !== v.id)
                  const selectedSource = cloneSourceMap[v.id] || otherVersions[0]?.id
                  return (
                    <div key={v.id} className="py-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-white">
                              {v.version}
                            </span>
                            <span className="text-[15px] font-semibold text-slate-800">
                              {v.label}
                            </span>
                            {v.is_default && (
                              <span className="rounded-full bg-emerald-600/10 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                                Default
                              </span>
                            )}
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                              {v.guides_count ?? 0} panduan
                            </span>
                          </div>
                          {v.summary_id && (
                            <p className="mt-1 text-xs font-medium text-slate-600 line-clamp-2">
                              {v.summary_id}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEdit(v)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                            title="Edit versi"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Hapus versi ${v.version} beserta seluruh dokumentasinya?`)) {
                                deleteMut.mutate(v.id)
                              }
                            }}
                            className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                            title="Hapus versi"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      {/* Clone Docs Bar */}
                      {otherVersions.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs">
                          <Copy size={14} className="text-slate-500 shrink-0" />
                          <span className="font-medium text-slate-700">Duplikasi Docs dari:</span>
                          <select
                            value={selectedSource ?? ''}
                            onChange={(e) =>
                              setCloneSourceMap({ ...cloneSourceMap, [v.id]: Number(e.target.value) })
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-800"
                          >
                            {otherVersions.map((o) => (
                              <option key={o.id} value={o.id}>
                                {o.version} ({o.guides_count ?? 0} panduan)
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={cloneMut.isPending || !selectedSource}
                            onClick={() =>
                              selectedSource &&
                              cloneMut.mutate({ targetId: v.id, sourceId: selectedSource })
                            }
                            className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                          >
                            Duplikasi ke {v.version}
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
