import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Tag as TagIcon, Plus, Pencil, Trash2, Search, Check, X, Loader2 } from 'lucide-react'
import { tagService } from '@/features/posts/services/tagService'
import type { Tag } from '@/shared/types'

function toSlug(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export default function TagsPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)

  const { data: tags = [], isLoading } = useQuery({
    queryKey: ['tags'],
    queryFn: tagService.list,
  })

  const createMut = useMutation({
    mutationFn: tagService.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tags'] })
      resetForm()
      toast.success('Tag berhasil ditambahkan')
    },
    onError: () => toast.error('Gagal menambahkan tag'),
  })

  const updateMut = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: { name: string; slug: string; description: string } }) =>
      tagService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tags'] })
      resetForm()
      toast.success('Tag berhasil diperbarui')
    },
    onError: () => toast.error('Gagal memperbarui tag'),
  })

  const deleteMut = useMutation({
    mutationFn: tagService.delete,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tags'] })
      toast.success('Tag berhasil dihapus')
    },
    onError: () => toast.error('Gagal menghapus tag'),
  })

  function resetForm() {
    setName('')
    setSlug('')
    setDescription('')
    setEditingId(null)
  }

  function startEdit(tag: Tag) {
    setEditingId(tag.id)
    setName(tag.name)
    setSlug(tag.slug)
    setDescription(tag.description ?? '')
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

  const filtered = tags.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.slug.toLowerCase().includes(search.toLowerCase()),
  )

  const isBusy = createMut.isPending || updateMut.isPending

  return (
    <div className="min-h-full bg-slate-50 px-5 py-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-bold tracking-[-0.03em] text-slate-900">
              Tag Konten
            </h1>
            <p className="mt-0.5 text-[14px] font-medium tracking-[-0.015em] text-slate-700">
              Kelola kata kunci dan label topik untuk memudahkan pencarian artikel.
            </p>
          </div>
          <span className="rounded-full bg-emerald-600/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[-0.015em] text-emerald-600">
            {tags.length} Tag Aktif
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
                title={editingId ? 'Edit Tag' : 'Tambah Tag Baru'}
              >
                {editingId ? 'Edit Tag' : 'Tambah Tag Baru'}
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
                Nama Tag *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (!editingId) setSlug(toSlug(e.target.value))
                }}
                placeholder="mis. Peer Review"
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
                placeholder="peer-review"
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
                placeholder="Catatan penggunaan tag ini..."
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
              {editingId ? 'Simpan Perubahan' : 'Tambah Tag'}
            </button>
          </form>

          {/* Daftar Tag */}
          <div className="lg:col-span-8 rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <TagIcon size={18} className="text-slate-500 shrink-0" />
                <h2 className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800 whitespace-nowrap truncate">
                  Daftar Tag
                </h2>
              </div>
              <div className="relative w-full sm:w-64">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari tag..."
                  className="input pl-9 py-2 text-xs"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="py-12 text-center text-sm font-medium text-slate-600">
                Memuat daftar tag...
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-12 text-center text-sm font-medium text-slate-600">
                Belum ada tag yang cocok.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filtered.map((tag) => (
                  <div
                    key={tag.id}
                    className="flex items-start justify-between gap-4 py-3.5 min-w-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <h3
                          className="text-[15px] font-semibold tracking-[-0.02em] text-slate-800 whitespace-nowrap truncate"
                          title={tag.name}
                        >
                          #{tag.name}
                        </h3>
                        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          /{tag.slug}
                        </span>
                        <span className="shrink-0 rounded-full bg-emerald-600/10 px-2 py-0.5 text-[11px] font-bold text-emerald-600 tabular-nums">
                          {tag.posts_count ?? 0} artikel
                        </span>
                      </div>
                      {tag.description && (
                        <p className="mt-1 text-[13px] font-medium tracking-[-0.015em] text-slate-600">
                          {tag.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(tag)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600 transition-colors"
                        title="Edit tag"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Hapus tag "${tag.name}"?`)) {
                            deleteMut.mutate(tag.id)
                          }
                        }}
                        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Hapus tag"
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
