import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { FolderOpen, Plus, Pencil, Trash2, Search, Check, X, Loader2 } from 'lucide-react'
import { categoryService } from '@/features/posts/services/categoryService'
import type { Category } from '@/shared/types'

function toSlug(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export default function CategoriesPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.list,
  })

  const createMut = useMutation({
    mutationFn: categoryService.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] })
      resetForm()
      toast.success('Kategori berhasil ditambahkan')
    },
    onError: () => toast.error('Gagal menambahkan kategori'),
  })

  const updateMut = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: { name: string; slug: string; description: string } }) =>
      categoryService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] })
      resetForm()
      toast.success('Kategori berhasil diperbarui')
    },
    onError: () => toast.error('Gagal memperbarui kategori'),
  })

  const deleteMut = useMutation({
    mutationFn: categoryService.delete,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] })
      toast.success('Kategori berhasil dihapus')
    },
    onError: () => toast.error('Gagal menghapus kategori'),
  })

  function resetForm() {
    setName('')
    setSlug('')
    setDescription('')
    setEditingId(null)
  }

  function startEdit(cat: Category) {
    setEditingId(cat.id)
    setName(cat.name)
    setSlug(cat.slug)
    setDescription(cat.description ?? '')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const payload = {
      name: name.trim(),
      slug: slug.trim() || toSlug(name),
      description: description.trim(),
    }
    if (editingId) {
      updateMut.mutate({ id: editingId, payload })
    } else {
      createMut.mutate(payload)
    }
  }

  const filtered = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.slug.toLowerCase().includes(search.toLowerCase()),
  )

  const isBusy = createMut.isPending || updateMut.isPending

  return (
    <div className="min-h-full bg-slate-50 px-5 py-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-bold tracking-[-0.03em] text-slate-900">
              Kategori Konten
            </h1>
            <p className="mt-0.5 text-[14px] font-medium tracking-[-0.015em] text-slate-700">
              Kelola pengelompokan artikel, berita, dan publikasi situs secara terpusat.
            </p>
          </div>
          <span className="rounded-full bg-emerald-600/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[-0.015em] text-emerald-600">
            {categories.length} Kategori Aktif
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Form Tambah / Edit */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-4 rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-4 self-start"
          >
            <div className="flex items-center justify-between gap-2 min-w-0">
              <h2
                className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800 whitespace-nowrap truncate"
                title={editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
              >
                {editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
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

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                Nama Kategori *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (!editingId) setSlug(toSlug(e.target.value))
                }}
                placeholder="mis. Teknologi Jurnal"
                className="input"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                Slug URL
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(toSlug(e.target.value))}
                placeholder="teknologi-jurnal"
                className="input font-mono text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                Deskripsi Singkat
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Penjelasan cakupan kategori ini..."
                className="input resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold tracking-[-0.015em] text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isBusy ? (
                <Loader2 size={16} className="animate-spin" />
              ) : editingId ? (
                <Check size={16} />
              ) : (
                <Plus size={16} />
              )}
              {editingId ? 'Simpan Perubahan' : 'Tambah Kategori'}
            </button>
          </form>

          {/* Daftar Kategori */}
          <div className="lg:col-span-8 rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <FolderOpen size={18} className="text-slate-500 shrink-0" />
                <h2 className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800 whitespace-nowrap truncate">
                  Daftar Kategori
                </h2>
              </div>
              <div className="relative w-full sm:w-64">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari kategori..."
                  className="input pl-9 py-2 text-xs"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="py-12 text-center text-sm font-medium text-slate-600">
                Memuat daftar kategori...
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-12 text-center text-sm font-medium text-slate-600">
                Belum ada kategori yang cocok.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filtered.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-start justify-between gap-4 py-3.5 min-w-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <h3
                          className="text-[15px] font-semibold tracking-[-0.02em] text-slate-800 whitespace-nowrap truncate"
                          title={cat.name}
                        >
                          {cat.name}
                        </h3>
                        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          /{cat.slug}
                        </span>
                        <span className="shrink-0 rounded-full bg-emerald-600/10 px-2 py-0.5 text-[11px] font-bold text-emerald-600 tabular-nums">
                          {cat.posts_count ?? 0} artikel
                        </span>
                      </div>
                      {cat.description && (
                        <p className="mt-1 text-[13px] font-medium tracking-[-0.015em] text-slate-600">
                          {cat.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(cat)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600 transition-colors"
                        title="Edit kategori"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Hapus kategori "${cat.name}"?`)) {
                            deleteMut.mutate(cat.id)
                          }
                        }}
                        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Hapus kategori"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
