import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { BookOpen, Check, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react'
import {
  docsService,
  type DocGuideData,
  type DocPageSummary,
} from '../services/docsService'

export default function AdminDocsPage() {
  const qc = useQueryClient()
  const [selectedVersionId, setSelectedVersionId] = useState<number | null>(null)
  const [selectedGuideId, setSelectedGuideId] = useState<number | null>(null)
  const [langTab, setLangTab] = useState<'id' | 'en'>('id')

  // Guide form state
  const [editingGuideId, setEditingGuideId] = useState<number | null>(null)
  const [guideForm, setGuideForm] = useState({
    role_badge_id: '',
    role_badge_en: '',
    title_id: '',
    title_en: '',
    description_id: '',
    description_en: '',
    slug: '',
    sort_order: 1,
    is_published: true,
  })

  // Page (Chapter) form state
  const [editingPageId, setEditingPageId] = useState<number | null>(null)
  const [pageForm, setPageForm] = useState({
    title_id: '',
    title_en: '',
    slug: '',
    content_id: '',
    content_en: '',
    sort_order: 1,
    is_published: true,
  })

  const { data: versions = [] } = useQuery({
    queryKey: ['admin-versions'],
    queryFn: docsService.listVersions,
  })

  useEffect(() => {
    if (versions.length > 0 && !selectedVersionId) {
      const def = versions.find((v) => v.is_default) ?? versions[0]
      setSelectedVersionId(def.id)
    }
  }, [versions, selectedVersionId])

  const { data: guides = [], isLoading: isGuidesLoading } = useQuery({
    queryKey: ['admin-doc-guides', selectedVersionId],
    queryFn: () => docsService.listGuides(selectedVersionId ?? undefined),
    enabled: Boolean(selectedVersionId),
  })

  useEffect(() => {
    if (guides.length > 0 && !guides.some((g) => g.id === selectedGuideId)) {
      setSelectedGuideId(guides[0].id)
    } else if (guides.length === 0) {
      setSelectedGuideId(null)
    }
  }, [guides, selectedGuideId])

  const activeGuide = guides.find((g) => g.id === selectedGuideId) ?? null

  const invalidateDocs = () => {
    qc.invalidateQueries({ queryKey: ['admin-doc-guides'] })
    qc.invalidateQueries({ queryKey: ['admin-versions'] })
    qc.invalidateQueries({ queryKey: ['public-docs-hub'] })
    qc.invalidateQueries({ queryKey: ['public-doc-page'] })
  }

  // Guide Mutations
  const saveGuideMut = useMutation({
    mutationFn: () => {
      if (editingGuideId) {
        return docsService.updateGuide(editingGuideId, guideForm)
      }
      return docsService.createGuide({
        ...guideForm,
        version_id: selectedVersionId!,
      })
    },
    onSuccess: (saved) => {
      invalidateDocs()
      setSelectedGuideId(saved.id)
      resetGuideForm()
      toast.success(editingGuideId ? 'Panduan diperbarui' : 'Panduan ditambahkan')
    },
    onError: () => toast.error('Gagal menyimpan panduan'),
  })

  const deleteGuideMut = useMutation({
    mutationFn: docsService.deleteGuide,
    onSuccess: () => {
      invalidateDocs()
      toast.success('Panduan dihapus')
    },
    onError: () => toast.error('Gagal menghapus panduan'),
  })

  // Page Mutations
  const savePageMut = useMutation({
    mutationFn: () => {
      if (editingPageId) {
        return docsService.updatePage(editingPageId, pageForm)
      }
      return docsService.createPage({
        ...pageForm,
        guide_id: selectedGuideId!,
      })
    },
    onSuccess: () => {
      invalidateDocs()
      resetPageForm()
      toast.success(editingPageId ? 'Bab tutorial diperbarui' : 'Bab tutorial ditambahkan')
    },
    onError: () => toast.error('Gagal menyimpan bab tutorial'),
  })

  const deletePageMut = useMutation({
    mutationFn: docsService.deletePage,
    onSuccess: () => {
      invalidateDocs()
      toast.success('Bab tutorial dihapus')
    },
    onError: () => toast.error('Gagal menghapus bab tutorial'),
  })

  function resetGuideForm() {
    setEditingGuideId(null)
    setGuideForm({
      role_badge_id: '',
      role_badge_en: '',
      title_id: '',
      title_en: '',
      description_id: '',
      description_en: '',
      slug: '',
      sort_order: guides.length + 1,
      is_published: true,
    })
  }

  function startEditGuide(g: DocGuideData) {
    setEditingGuideId(g.id)
    setGuideForm({
      role_badge_id: g.role_badge_id || '',
      role_badge_en: g.role_badge_en || '',
      title_id: g.title_id,
      title_en: g.title_en || '',
      description_id: g.description_id || '',
      description_en: g.description_en || '',
      slug: g.slug,
      sort_order: g.sort_order,
      is_published: g.is_published !== false,
    })
  }

  function resetPageForm() {
    setEditingPageId(null)
    setPageForm({
      title_id: '',
      title_en: '',
      slug: '',
      content_id: '',
      content_en: '',
      sort_order: (activeGuide?.pages.length ?? 0) + 1,
      is_published: true,
    })
  }

  function startEditPage(p: DocPageSummary) {
    setEditingPageId(p.id)
    setPageForm({
      title_id: p.title_id,
      title_en: p.title_en || '',
      slug: p.slug,
      content_id: p.content_id || '',
      content_en: p.content_en || '',
      sort_order: p.sort_order,
      is_published: p.is_published !== false,
    })
  }

  return (
    <div className="min-h-full bg-slate-50 px-5 py-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header + Version Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-bold tracking-[-0.03em] text-slate-900">
              Dokumentasi &amp; Tutorial (PKP Docs)
            </h1>
            <p className="mt-0.5 text-[14px] font-medium tracking-[-0.015em] text-slate-700">
              Kelola panduan per peran dan bab tutorial bilingual (ID/EN) untuk setiap versi rilis IamJOS.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedVersionId ?? ''}
              onChange={(e) => setSelectedVersionId(Number(e.target.value))}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 shadow-sm"
            >
              {versions.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label} ({v.version})
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 rounded-xl bg-white p-1 border border-slate-200">
              {(['id', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLangTab(code)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                    langTab === code ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Guides List + Guide Form */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-[24px] bg-white p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800">
                  Daftar Panduan ({guides.length})
                </h2>
              </div>

              {isGuidesLoading ? (
                <p className="text-xs text-slate-600 py-4 text-center">Memuat panduan...</p>
              ) : guides.length === 0 ? (
                <p className="text-xs text-slate-600 py-4 text-center">
                  Belum ada panduan untuk versi ini.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {guides.map((g) => {
                    const active = g.id === selectedGuideId
                    return (
                      <li
                        key={g.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                          active
                            ? 'border-blue-600 bg-blue-600/5'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedGuideId(g.id)
                            resetPageForm()
                          }}
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="text-xs font-semibold text-slate-800 truncate">
                            {g.title_id}
                          </p>
                          <p className="text-[11px] font-medium text-slate-600">
                            /{g.slug} · {g.pages.length} bab
                          </p>
                        </button>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditGuide(g)}
                            className="p-1.5 text-slate-500 hover:text-blue-600"
                            title="Edit panduan"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Hapus panduan "${g.title_id}" beserta semua babnya?`)) {
                                deleteGuideMut.mutate(g.id)
                              }
                            }}
                            className="p-1.5 text-slate-500 hover:text-red-600"
                            title="Hapus panduan"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            {/* Form Guide */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!guideForm.title_id.trim()) return
                saveGuideMut.mutate()
              }}
              className="rounded-[24px] bg-white p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-semibold text-slate-800">
                  {editingGuideId ? 'Edit Panduan' : 'Tambah Panduan Baru'}
                </h3>
                {editingGuideId && (
                  <button
                    type="button"
                    onClick={resetGuideForm}
                    className="text-xs text-slate-600 hover:text-slate-900 inline-flex items-center gap-1"
                  >
                    <X size={13} /> Batal
                  </button>
                )}
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                  Badge Peran ({langTab.toUpperCase()})
                </label>
                <input
                  type="text"
                  value={langTab === 'id' ? guideForm.role_badge_id : guideForm.role_badge_en}
                  onChange={(e) =>
                    setGuideForm({
                      ...guideForm,
                      [langTab === 'id' ? 'role_badge_id' : 'role_badge_en']: e.target.value,
                    })
                  }
                  placeholder={langTab === 'id' ? 'mis. Editor' : 'e.g. Editorial Workflow'}
                  className="input text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                  Judul Panduan ({langTab.toUpperCase()}) {langTab === 'id' ? '*' : ''}
                </label>
                <input
                  type="text"
                  required={langTab === 'id'}
                  value={langTab === 'id' ? guideForm.title_id : guideForm.title_en}
                  onChange={(e) =>
                    setGuideForm({
                      ...guideForm,
                      [langTab === 'id' ? 'title_id' : 'title_en']: e.target.value,
                    })
                  }
                  placeholder="Judul panduan..."
                  className="input text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                  Deskripsi ({langTab.toUpperCase()})
                </label>
                <textarea
                  rows={2}
                  value={langTab === 'id' ? guideForm.description_id : guideForm.description_en}
                  onChange={(e) =>
                    setGuideForm({
                      ...guideForm,
                      [langTab === 'id' ? 'description_id' : 'description_en']: e.target.value,
                    })
                  }
                  className="input resize-none text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={saveGuideMut.isPending || !selectedVersionId}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saveGuideMut.isPending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                {editingGuideId ? 'Simpan Panduan' : 'Tambah Panduan'}
              </button>
            </form>
          </div>

          {/* Right Column: Chapters of Active Guide + Chapter Editor */}
          <div className="lg:col-span-8 space-y-5">
            {!activeGuide ? (
              <div className="rounded-[24px] bg-white p-10 text-center text-sm text-slate-600 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                Pilih atau buat Panduan terlebih dahulu di sisi kiri untuk mengelola bab tutorial.
              </div>
            ) : (
              <>
                <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <BookOpen size={18} className="text-slate-500 shrink-0" />
                      <h2 className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800 truncate">
                        Bab Tutorial: {activeGuide.title_id}
                      </h2>
                    </div>
                    <span className="rounded-full bg-emerald-600/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 shrink-0">
                      {activeGuide.pages.length} Bab
                    </span>
                  </div>

                  {activeGuide.pages.length === 0 ? (
                    <p className="text-xs text-slate-600 py-4 text-center">
                      Belum ada bab tutorial pada panduan ini.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {activeGuide.pages.map((pg) => (
                        <div key={pg.id} className="flex items-center justify-between gap-3 py-2.5">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-slate-800 truncate">
                              {pg.title_id}
                            </p>
                            <p className="text-[11px] font-medium text-slate-600">
                              /{pg.slug} · Urutan #{pg.sort_order}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditPage(pg)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                              title="Edit bab"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Hapus bab "${pg.title_id}"?`)) {
                                  deletePageMut.mutate(pg.id)
                                }
                              }}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                              title="Hapus bab"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Chapter Editor Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!pageForm.title_id.trim()) return
                    savePageMut.mutate()
                  }}
                  className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800">
                      {editingPageId ? 'Edit Bab Tutorial' : 'Tambah Bab Tutorial Baru'}
                    </h3>
                    {editingPageId && (
                      <button
                        type="button"
                        onClick={resetPageForm}
                        className="text-xs text-slate-600 hover:text-slate-900 inline-flex items-center gap-1"
                      >
                        <X size={14} /> Batal
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                        Judul Bab ({langTab.toUpperCase()}) {langTab === 'id' ? '*' : ''}
                      </label>
                      <input
                        type="text"
                        required={langTab === 'id'}
                        value={langTab === 'id' ? pageForm.title_id : pageForm.title_en}
                        onChange={(e) =>
                          setPageForm({
                            ...pageForm,
                            [langTab === 'id' ? 'title_id' : 'title_en']: e.target.value,
                          })
                        }
                        placeholder="mis. 1. Mengirim Naskah Baru"
                        className="input text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                        Urutan Bab
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={pageForm.sort_order}
                        onChange={(e) =>
                          setPageForm({ ...pageForm, sort_order: Number(e.target.value) || 1 })
                        }
                        className="input text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                      Konten Tutorial HTML ({langTab.toUpperCase()}) — gunakan &lt;h2&gt;/&lt;h3&gt; untuk Auto-TOC
                    </label>
                    <textarea
                      rows={8}
                      value={langTab === 'id' ? pageForm.content_id : pageForm.content_en}
                      onChange={(e) =>
                        setPageForm({
                          ...pageForm,
                          [langTab === 'id' ? 'content_id' : 'content_en']: e.target.value,
                        })
                      }
                      placeholder="<h2>Langkah Pertama</h2><p>Penjelasan tutorial...</p>"
                      className="input font-mono text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savePageMut.isPending}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {savePageMut.isPending ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : editingPageId ? (
                      <Check size={16} />
                    ) : (
                      <Plus size={16} />
                    )}
                    {editingPageId ? 'Simpan Perubahan Bab' : 'Tambahkan Bab Tutorial'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
