import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  EyeOff,
} from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { StatusBadge } from '@/shared/components/ui/StatusBadge'
import { usePageList, usePageMutations } from '../hooks/usePages'

// ── Skeleton row ──────────────────────────────────────────────────────────────

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      <td className="px-6 py-4">
        <div className="space-y-1.5">
          <div className="h-3.5 w-48 rounded bg-neutral-200" />
          <div className="h-3 w-32 rounded bg-neutral-200" />
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="h-5 w-20 rounded-full bg-neutral-200" />
      </td>
      <td className="px-6 py-4">
        <div className="h-3 w-24 rounded bg-neutral-200" />
      </td>
      <td className="px-6 py-4">
        <div className="h-3 w-20 rounded bg-neutral-200" />
      </td>
      <td className="px-6 py-4">
        <div className="flex gap-2">
          <div className="h-8 w-8 rounded-lg bg-neutral-200" />
          <div className="h-8 w-8 rounded-lg bg-neutral-200" />
          <div className="h-8 w-8 rounded-lg bg-neutral-200" />
        </div>
      </td>
    </tr>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function PagesListPage() {
  const navigate = useNavigate()
  const [rawSearch, setRawSearch] = useState('')
  const debouncedSearch = useDebounce(rawSearch, 300)

  const { query, page, setPage, setSearch, status, setStatus } = usePageList()
  const { deletePage, publishPage, unpublishPage } = usePageMutations()

  // Sync debounced search into the hook
  useEffect(() => {
    setSearch(debouncedSearch)
    setPage(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  const pages = query.data?.data ?? []
  const meta = query.data?.meta
  const totalPages = meta?.last_page ?? 1

  // ── Handlers ────────────────────────────────────────────────────────────────

  async function handleDelete(id: number, title: string) {
    if (!window.confirm(`Hapus "${title}"? Tindakan ini tidak dapat dibatalkan.`)) return
    try {
      await deletePage.mutateAsync(id)
      toast.success('Halaman berhasil dihapus')
    } catch {
      toast.error('Gagal menghapus halaman')
    }
  }

  async function handlePublish(id: number) {
    try {
      await publishPage.mutateAsync(id)
      toast.success('Halaman berhasil dipublikasikan')
    } catch {
      toast.error('Gagal mempublikasikan halaman')
    }
  }

  async function handleUnpublish(id: number) {
    try {
      await unpublishPage.mutateAsync(id)
      toast.success('Halaman dikembalikan ke draf')
    } catch {
      toast.error('Gagal mengembalikan halaman ke draf')
    }
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-full bg-neutral-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-medium text-[#101D35]">Halaman Statis</h1>
            <p className="mt-0.5 text-sm text-slate-600">
              Kelola halaman statis untuk situs Anda
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/pages/new')}
            className="inline-flex items-center gap-2 border border-[#101D35] bg-[#101D35] px-4 py-2.5 text-sm font-semibold text-[#F6F7F5] hover:bg-[#3C7892] hover:border-[#3C7892] transition-colors"
          >
            <Plus size={16} />
            Buat Halaman
          </button>
        </div>

        {/* Filters */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative max-w-sm flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
            />
            <input
              type="search"
              placeholder="Cari halaman…"
              value={rawSearch}
              onChange={(e) => setRawSearch(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 bg-white py-2.5 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {/* Status filter */}
          <div className="flex gap-1 rounded-xl border border-neutral-200 bg-white p-1 shadow-sm">
            {(['', 'draft', 'published'] as const).map((s) => (
              <button
                key={s || 'all'}
                type="button"
                onClick={() => {
                  setStatus(s)
                  setPage(1)
                }}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  status === s
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                {s === '' ? 'Semua' : s === 'draft' ? 'Draf' : 'Terbit'}
              </button>
            ))}
          </div>
        </div>

        {/* Table card */}
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-neutral-200">
            <thead className="bg-neutral-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-[-0.015em] text-slate-600"
                >
                  Judul / Slug
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-[-0.015em] text-slate-600"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-[-0.015em] text-slate-600"
                >
                  Penulis
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-[-0.015em] text-slate-600"
                >
                  Tanggal
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-[-0.015em] text-slate-600"
                >
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 bg-white">
              {query.isLoading
                ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                : pages.length === 0
                  ? (
                    <tr>
                      <td colSpan={5} className="py-16 text-center">
                        <div className="flex flex-col items-center gap-2 text-neutral-400">
                          <FileText size={36} strokeWidth={1.5} />
                          <p className="text-sm font-medium">Tidak ada halaman ditemukan</p>
                          {rawSearch && (
                            <p className="text-xs">
                              Coba sesuaikan pencarian atau{' '}
                              <button
                                className="text-[#3C7892] hover:underline"
                                onClick={() => setRawSearch('')}
                              >
                                hapus filter
                              </button>
                            </p>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                  : pages.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-neutral-50 transition-colors"
                    >
                      {/* Title + Slug */}
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-neutral-900">
                          {p.title}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-neutral-400">
                          /{p.slug}
                        </p>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <StatusBadge status={p.status} />
                      </td>

                      {/* Author */}
                      <td className="px-6 py-4 text-sm text-neutral-600">
                        {p.author.name}
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 text-sm text-neutral-500">
                        {p.published_at
                          ? format(new Date(p.published_at), 'MMM d, yyyy')
                          : format(new Date(p.updated_at), 'MMM d, yyyy')}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          {/* Edit */}
                          <button
                            type="button"
                            title="Sunting halaman"
                            onClick={() => navigate(`/admin/pages/${p.id}/edit`)}
                            className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 transition-colors"
                          >
                            <Pencil size={15} />
                          </button>

                          {/* Publish / Unpublish */}
                          {p.status === 'draft' ? (
                            <button
                              type="button"
                              title="Publikasikan halaman"
                              onClick={() => handlePublish(p.id)}
                              disabled={publishPage.isPending}
                              className="rounded-lg p-1.5 text-neutral-500 hover:bg-emerald-50 hover:text-emerald-600 transition-colors disabled:opacity-50"
                            >
                              <Globe size={15} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              title="Kembalikan ke draf"
                              onClick={() => handleUnpublish(p.id)}
                              disabled={unpublishPage.isPending}
                              className="rounded-lg p-1.5 text-neutral-500 hover:bg-amber-50 hover:text-amber-600 transition-colors disabled:opacity-50"
                            >
                              <EyeOff size={15} />
                            </button>
                          )}

                          {/* Delete */}
                          <button
                            type="button"
                            title="Hapus halaman"
                            onClick={() => handleDelete(p.id, p.title)}
                            disabled={deletePage.isPending}
                            className="rounded-lg p-1.5 text-neutral-500 hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-50"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>

          {/* Pagination */}
          {meta && totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-neutral-200 bg-neutral-50 px-6 py-3">
              <p className="text-xs text-neutral-500">
                {meta.total} halaman &middot; Halaman{' '}
                {meta.current_page} dari {totalPages}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      p === page
                        ? 'bg-primary-600 text-white'
                        : 'text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                  className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Next page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
