import { useRef, useState } from 'react'
import toast from 'react-hot-toast'
import {
  Upload,
  Image as ImageIcon,
  X,
  Search,
  Check,
  Loader2,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
} from 'lucide-react'
import { useMediaQuery, useMediaMutations } from '@/features/media/hooks/useMedia'
import { type MediaItem } from '@/features/media/services/mediaService'
import { useDebounce } from '@/shared/hooks/useDebounce'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 // 5MB

export function getMediaImageSrc(id: number | null | undefined, fallbackUrl?: string | null) {
  if (id && id > 0) return `/api/media/${id}/file`
  if (fallbackUrl?.trim()) return fallbackUrl.trim()
  return null
}

interface SingleImageUploaderProps {
  multiple?: false
  value: number | null
  fallbackUrl?: string | null
  onChange: (id: number | null, item?: MediaItem | null) => void
  helperText?: string
}

interface MultiImageUploaderProps {
  multiple: true
  values: number[]
  onChangeMultiple: (ids: number[]) => void
  helperText?: string
}

type ImageUploaderProps = SingleImageUploaderProps | MultiImageUploaderProps

export function ImageUploader(props: ImageUploaderProps) {
  const isMulti = props.multiple === true
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 250)

  const [modalSingleId, setModalSingleId] = useState<number | null>(null)
  const [modalMultiIds, setModalMultiIds] = useState<number[]>([])

  const { data: mediaData, isLoading: isMediaLoading } = useMediaQuery(page, debouncedSearch, 'image')
  const { uploadMedia } = useMediaMutations()

  const items = mediaData?.data ?? []
  const totalPages = mediaData?.meta?.last_page ?? 1

  function openLibrary() {
    if (isMulti) {
      setModalMultiIds([...props.values])
    } else {
      setModalSingleId(props.value ?? null)
    }
    setModalOpen(true)
  }

  async function processFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList)
    if (files.length === 0) return

    const validFiles: File[] = []
    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        toast.error(`"${file.name}" bukan file gambar yang valid.`)
        continue
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        toast.error(`"${file.name}" melebihi batas ukuran 5 MB.`)
        continue
      }
      validFiles.push(file)
    }

    if (validFiles.length === 0) return

    const filesToUpload = isMulti ? validFiles : [validFiles[0]]
    setIsUploading(true)
    try {
      const uploaded: MediaItem[] = []
      for (const file of filesToUpload) {
        const res = await uploadMedia.mutateAsync(file)
        uploaded.push(res)
      }

      if (uploaded.length > 0) {
        if (isMulti) {
          const merged = [...props.values]
          for (const item of uploaded) {
            if (!merged.includes(item.id)) merged.push(item.id)
          }
          props.onChangeMultiple(merged)
          if (modalOpen) {
            setModalMultiIds((prev) => {
              const next = [...prev]
              for (const item of uploaded) {
                if (!next.includes(item.id)) next.push(item.id)
              }
              return next
            })
          }
          toast.success(`${uploaded.length} gambar berhasil diunggah`)
        } else {
          const first = uploaded[0]
          props.onChange(first.id, first)
          if (modalOpen) setModalSingleId(first.id)
        }
      }
    } catch {
      toast.error('Gagal mengunggah gambar. Silakan coba lagi.')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files?.length) {
      processFiles(e.dataTransfer.files)
    }
  }

  function moveMultiItem(index: number, delta: -1 | 1) {
    if (!isMulti) return
    const target = index + delta
    if (target < 0 || target >= props.values.length) return
    const next = [...props.values]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    props.onChangeMultiple(next)
  }

  function removeMultiItem(id: number) {
    if (!isMulti) return
    props.onChangeMultiple(props.values.filter((v) => v !== id))
  }

  function toggleModalMulti(id: number) {
    setModalMultiIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function confirmModalSelection() {
    if (isMulti) {
      props.onChangeMultiple(modalMultiIds)
    } else if (modalSingleId) {
      const found = items.find((i) => i.id === modalSingleId) || null
      props.onChange(modalSingleId, found)
    }
    setModalOpen(false)
  }

  const singleSrc = !isMulti ? getMediaImageSrc(props.value, props.fallbackUrl) : null

  return (
    <div className="space-y-3">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple={isMulti}
        onChange={(e) => {
          if (e.target.files?.length) processFiles(e.target.files)
        }}
        className="sr-only"
      />

      {/* Single Image Preview */}
      {!isMulti && singleSrc && (
        <div className="relative overflow-hidden rounded-[20px] border border-slate-200 bg-slate-50 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <img
            src={singleSrc}
            alt="Preview gambar"
            className="h-40 w-full object-cover"
          />
          <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 border-t border-slate-100">
            <span className="text-[12px] font-medium tracking-[-0.015em] text-slate-700 truncate">
              {props.value ? `Gambar terpilih (#${props.value})` : 'Gambar kustom aktif'}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold tracking-[-0.015em] text-slate-700 hover:border-blue-600 hover:text-blue-600 transition-colors"
              >
                Ganti
              </button>
              <button
                type="button"
                onClick={() => props.onChange(null, null)}
                className="rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-[11px] font-semibold tracking-[-0.015em] text-red-600 hover:bg-red-100 transition-colors"
                title="Hapus gambar"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Multi Image Thumbnail Grid */}
      {isMulti && props.values.length > 0 && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {props.values.map((id, idx) => (
            <div
              key={`${id}-${idx}`}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
            >
              <img
                src={`/api/media/${id}/file`}
                alt={`Galeri ${idx + 1}`}
                className="h-24 w-full object-cover"
              />
              <span className="absolute left-1.5 top-1.5 rounded-md bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-white">
                {idx + 1}
              </span>
              <div className="flex items-center justify-between bg-white px-1.5 py-1 border-t border-slate-100">
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveMultiItem(idx, -1)}
                    className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                    title="Geser kiri"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === props.values.length - 1}
                    onClick={() => moveMultiItem(idx, 1)}
                    className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                    title="Geser kanan"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeMultiItem(id)}
                  className="rounded p-1 text-red-600 hover:bg-red-50"
                  title="Hapus gambar"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dropzone Upload Langsung */}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-[20px] border-2 border-dashed p-4 text-center transition-colors ${
          isDragging
            ? 'border-blue-600 bg-blue-600/5'
            : 'border-slate-300 bg-slate-50/70 hover:border-slate-400'
        }`}
      >
        <div className="flex flex-col items-center gap-2">
          {isUploading ? (
            <Loader2 size={22} className="animate-spin text-blue-600" />
          ) : (
            <Upload size={20} className="text-slate-500" />
          )}
          <div className="text-[12px] font-medium tracking-[-0.015em] text-slate-700">
            {isUploading
              ? 'Mengunggah gambar...'
              : isMulti
                ? 'Tarik & lepas beberapa gambar di sini'
                : 'Tarik & lepas gambar di sini'}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-[12px] font-semibold tracking-[-0.015em] text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <Upload size={14} />
              {isMulti ? 'Upload Multi Gambar' : 'Upload Gambar'}
            </button>
            <button
              type="button"
              onClick={openLibrary}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-[12px] font-semibold tracking-[-0.015em] text-slate-700 hover:border-slate-400 hover:bg-slate-50 transition-colors"
            >
              <FolderOpen size={14} />
              Pilih dari Pustaka Media
            </button>
          </div>
          <p className="text-[11px] font-medium tracking-[-0.015em] text-slate-600">
            {props.helperText || 'Format JPG, PNG, WebP, SVG • Maksimal 5 MB per file'}
          </p>
        </div>
      </div>

      {/* Modal Pustaka Media */}
      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-[24px] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800">
                  {isMulti ? 'Pilih Beberapa Gambar dari Pustaka Media' : 'Pilih Gambar dari Pustaka Media'}
                </h3>
                <p className="text-[12px] font-medium tracking-[-0.015em] text-slate-600">
                  {isMulti
                    ? `${modalMultiIds.length} gambar dipilih`
                    : modalSingleId
                      ? `1 gambar dipilih (#${modalSingleId})`
                      : 'Klik gambar untuk memilih atau unggah file baru'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-6 py-3">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama file gambar..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isUploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                {isMulti ? 'Unggah Banyak File' : 'Unggah Gambar Baru'}
              </button>
            </div>

            {/* Grid */}
            <div className="flex-1 overflow-y-auto p-6 min-h-[280px]">
              {isMediaLoading ? (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="aspect-square animate-pulse rounded-2xl bg-slate-100" />
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <ImageIcon size={36} className="text-slate-400 mb-2" />
                  <p className="text-sm font-semibold text-slate-700">Belum ada gambar di Pustaka Media</p>
                  <p className="mt-1 text-xs font-medium text-slate-600">
                    Klik tombol &quot;Unggah Gambar Baru&quot; di atas untuk mengunggah file dari komputer Anda.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                  {items.map((item) => {
                    const selected = isMulti
                      ? modalMultiIds.includes(item.id)
                      : modalSingleId === item.id
                    const src = item.thumbnail_300_url || item.file_url || `/api/media/${item.id}/file`
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => (isMulti ? toggleModalMulti(item.id) : setModalSingleId(item.id))}
                        className={`group relative aspect-square overflow-hidden rounded-2xl border bg-slate-50 transition-all ${
                          selected
                            ? 'border-blue-600 ring-2 ring-blue-600'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <img src={src} alt={item.original_filename} className="h-full w-full object-cover" />
                        {selected && (
                          <div className="absolute right-2 top-2 rounded-full bg-blue-600 p-1 text-white shadow">
                            <Check size={12} strokeWidth={3} />
                          </div>
                        )}
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-1.5 text-left">
                          <span className="block truncate text-[11px] font-medium text-white">
                            {item.original_filename}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                {totalPages > 1 && (
                  <>
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 disabled:opacity-40"
                    >
                      Prev
                    </button>
                    <span>
                      {page} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={!isMulti && !modalSingleId}
                  onClick={confirmModalSelection}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isMulti ? `Gunakan ${modalMultiIds.length} Gambar` : 'Gunakan Gambar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
