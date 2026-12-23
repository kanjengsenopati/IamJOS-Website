import { useState, useEffect } from 'react'
import {
  Search,
  Upload,
  Trash2,
  Image as ImageIcon,
  FileText,
  Copy,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { Text } from '@/shared/components/ui/Text'
import { useMediaQuery, useMediaMutations } from '../hooks/useMedia'

export default function MediaLibraryPage() {
  const [rawSearch, setRawSearch] = useState('')
  const debouncedSearch = useDebounce(rawSearch, 300)
  
  const [page, setPage] = useState(1)
  const [filterType, setFilterType] = useState<'all' | 'image' | 'document'>('all')

  const { data: mediaData, isLoading, isError, refetch } = useMediaQuery(
    page,
    debouncedSearch,
    filterType === 'all' ? '' : filterType
  )

  const { uploadMedia, deleteMedia } = useMediaMutations()

  // Reset page when search or filter changes
  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, filterType])

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    const file = files[0]
    uploadMedia.mutate(file)
  }

  const handleDelete = (id: number, name: string) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus "${name}"?`)) return
    deleteMedia.mutate(id)
  }

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url)
    toast.success('URL berkas disalin ke papan klip')
  }

  // ── Helpers ─────────────────────────────────────────────────────────────────

  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const dm = decimals < 0 ? 0 : decimals
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i]
  }

  const items = mediaData?.data ?? []
  const meta = mediaData?.meta
  const totalPages = meta?.last_page ?? 1

  return (
    <div className="min-h-full bg-neutral-50 px-5 py-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Text.H1>Pustaka Media</Text.H1>
            <Text.Body className="mt-1">
              Unggah, kelola, dan gunakan berkas media di seluruh halaman dan artikel.
            </Text.Body>
          </div>

          {/* Upload Button */}
          <label className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[#101D35] bg-[#101D35] px-4 py-2.5 text-sm font-semibold text-[#F6F7F5] transition-colors hover:bg-[#3C7892] hover:border-[#3C7892]">
            <Upload size={16} strokeWidth={2} />
            <span>Unggah Berkas Baru</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/svg+xml,application/pdf"
              onChange={handleFileUpload}
              className="sr-only"
              disabled={uploadMedia.isPending}
            />
          </label>
        </div>

        {/* Filters & Search */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative max-w-xs flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="search"
              placeholder="Cari berdasarkan nama berkas…"
              value={rawSearch}
              onChange={(e) => setRawSearch(e.target.value)}
              className="w-full rounded-[24px] border border-neutral-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="flex gap-1 rounded-xl bg-white p-1 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            {(['all', 'image', 'document'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFilterType(type)}
                className={`rounded-lg px-4 py-1.5 text-sm font-semibold capitalize transition-all ${
                  filterType === type
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-neutral-100'
                }`}
              >
                {type === 'all' ? 'Semua Berkas' : type === 'image' ? 'Gambar' : 'Dokumen'}
              </button>
            ))}
          </div>
        </div>

        {/* Drag Drop Area / Progress */}
        {uploadMedia.isPending && (
          <div className="mb-6 rounded-[24px] bg-blue-50/50 p-6 text-center animate-pulse border border-dashed border-blue-200">
            <Text.Body className="text-blue-600 font-semibold flex items-center justify-center gap-2">
              <Upload size={18} className="animate-bounce" />
              Mengunggah berkas media Anda, harap tunggu...
            </Text.Body>
          </div>
        )}

        {/* Grid List */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square animate-pulse rounded-[24px] bg-neutral-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-[24px] bg-white p-12 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <Text.Body className="text-red-500 font-semibold mb-3">
              Gagal memuat berkas media.
            </Text.Body>
            <button
              onClick={() => refetch()}
              className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-neutral-50"
            >
              Coba Lagi
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-[24px] bg-white p-16 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 mb-4">
              <ImageIcon size={28} className="text-slate-400" />
            </div>
            <Text.H2>Belum ada media</Text.H2>
            <Text.Body className="mt-2 max-w-sm mx-auto">
              {rawSearch
                ? 'Tidak ada berkas yang cocok dengan pencarian Anda. Coba kata kunci lain.'
                : 'Pustaka media masih kosong. Unggah gambar atau PDF untuk digunakan di situs.'}
            </Text.Body>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {items.map((item) => {
              const isImg = item.mime_type.startsWith('image/')
              // Determine preview url: use backend relative path URL mapped via Storage::url
              // The backend model appends file_url, thumbnail_300_url, etc.
              const fileUrl = item.file_url || `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/storage/${item.file_path}`
              const thumbUrl = item.thumbnail_300_url || fileUrl

              return (
                <div
                  key={item.id}
                  className="group relative flex flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-transform duration-200 hover:-translate-y-1"
                >
                  {/* Preview Area */}
                  <div className="relative aspect-square w-full bg-neutral-50 overflow-hidden">
                    {isImg ? (
                      <img
                        src={thumbUrl}
                        alt={item.original_filename}
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-4">
                        <FileText size={48} className="text-slate-300" />
                        <Text.Caption className="mt-2 text-center font-semibold line-clamp-2 px-2">
                          {item.original_filename.split('.').pop()?.toUpperCase()}
                        </Text.Caption>
                      </div>
                    )}

                    {/* Action Hover Overlay */}
                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 transition-opacity duration-150 group-hover:opacity-100" />

                    {/* Top-Right Action Cluster */}
                    <div className="absolute right-3 top-3 flex items-center gap-1.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100 z-10">
                      <button
                        type="button"
                        onClick={() => copyToClipboard(fileUrl)}
                        title="Salin URL berkas"
                        className="rounded-lg bg-white/95 p-1.5 text-slate-600 hover:text-blue-600 transition-colors shadow-sm"
                      >
                        <Copy size={16} />
                      </button>
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="Buka berkas di tab baru"
                        className="rounded-lg bg-white/95 p-1.5 text-slate-600 hover:text-emerald-600 transition-colors shadow-sm"
                      >
                        <ExternalLink size={16} />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id, item.original_filename)}
                        title="Hapus berkas"
                        className="rounded-lg bg-white/95 p-1.5 text-slate-600 hover:text-red-600 transition-colors shadow-sm"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Metadata Area */}
                  <div className="flex-1 p-4 flex flex-col justify-between">
                    <Text.Body className="font-semibold line-clamp-1 text-slate-800" title={item.original_filename}>
                      {item.original_filename}
                    </Text.Body>
                    <div className="mt-1 flex items-center justify-between text-neutral-400">
                      <Text.Caption className="text-slate-400">
                        {formatBytes(item.file_size)}
                      </Text.Caption>
                      <Text.Caption className="font-mono text-[10px]">
                        ID: {item.id}
                      </Text.Caption>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        {meta && totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between border-t border-neutral-100 pt-6">
            <Text.Caption className="text-slate-600">
              Menampilkan {items.length} dari {meta.total} berkas
            </Text.Caption>
            
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-xl border border-neutral-200 bg-white p-2 text-slate-600 hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`rounded-xl px-3.5 py-1.5 text-sm font-semibold transition-all ${
                    p === page
                      ? 'bg-primary-600 text-white'
                      : 'border border-neutral-200 bg-white text-slate-600 hover:bg-neutral-50'
                  }`}
                >
                  {p}
                </button>
              ))}

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-xl border border-neutral-200 bg-white p-2 text-slate-600 hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
