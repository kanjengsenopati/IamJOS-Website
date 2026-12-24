import { useState } from 'react'
import { X, Upload, Image as ImageIcon, Search, Check } from 'lucide-react'
import { useMediaQuery, useMediaMutations } from '@/features/media/hooks/useMedia'
import { type MediaItem } from '@/features/media/services/mediaService'
import { Text } from '@/shared/components/ui/Text'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { resolveMediaUrl } from '@/shared/utils/mediaUrl'

// Since MediaPicker props expects Media from types, let's map MediaItem to Media compatibility.
interface MediaPickerProps {
  value?: any | null
  onChange: (media: any | null) => void
  label?: string
  accept?: string
  compact?: boolean
  triggerLabel?: string
}

export function MediaPicker({
  value,
  onChange,
  label = 'Featured Image',
  accept = 'image/*',
  compact = false,
  triggerLabel = 'Pilih dari Media',
}: MediaPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null)

  // We are selecting images/icons for featured images usually, so we filter by image type.
  const { data: mediaData, isLoading } = useMediaQuery(page, debouncedSearch, 'image')
  const { uploadMedia } = useMediaMutations()

  const handleSelect = (item: MediaItem) => {
    setSelectedItem(item)
  }

  const handleConfirm = () => {
    if (!selectedItem) return
    
    // Map to the shape expected by form editors
    onChange?.({
      id: selectedItem.id,
      original_filename: selectedItem.original_filename,
      filename: selectedItem.original_filename,
      file_path: selectedItem.file_path,
      file_url: selectedItem.file_url,
      mime_type: selectedItem.mime_type,
      file_size: selectedItem.file_size,
      thumbnail_300: selectedItem.thumbnail_300,
      thumbnail_800: selectedItem.thumbnail_800,
      thumbnails: {
        medium: selectedItem.thumbnail_300_url || selectedItem.file_url,
      }
    })
    setIsOpen(false)
  }

  const handleRemove = () => {
    onChange?.(null)
    setSelectedItem(null)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    const file = files[0]
    uploadMedia.mutate(file, {
      onSuccess: (newMedia) => {
        setSelectedItem(newMedia)
      }
    })
  }

  const items = mediaData?.data ?? []
  const meta = mediaData?.meta
  const totalPages = meta?.last_page ?? 1

  // Format preview URL
  const selectedPreviewUrl =
    value?.thumbnails?.medium || resolveMediaUrl(value, '300') || value?.file_url || ''

  return (
    <div className={compact ? 'inline-block' : 'space-y-2'}>
      {!compact && (
        <label className="block text-sm font-semibold text-slate-700">
          {label}
        </label>
      )}

      {compact ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold tracking-[-0.015em] text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
        >
          <ImageIcon size={15} className="text-slate-500" />
          <span>{triggerLabel}</span>
        </button>
      ) : value ? (
        <div className="relative inline-block group">
          <img
            src={selectedPreviewUrl}
            alt={value.filename || value.original_filename}
            className="h-32 w-32 rounded-[24px] border border-neutral-100 object-cover shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
          />
          <div className="absolute inset-0 bg-black/40 rounded-[24px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="rounded-lg bg-white p-1 text-slate-600 hover:text-primary-600 transition-colors shadow-sm"
              title="Change Image"
            >
              <Upload size={14} />
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="rounded-lg bg-white p-1 text-slate-600 hover:text-red-600 transition-colors shadow-sm"
              title="Remove Image"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex h-32 w-32 flex-col items-center justify-center rounded-[24px] border border-dashed border-neutral-300 bg-neutral-50 text-neutral-500 hover:border-neutral-400 hover:bg-neutral-100 transition-all shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
        >
          <ImageIcon size={24} className="mb-2 text-slate-400" />
          <Text.Caption className="font-semibold text-slate-500">Select Image</Text.Caption>
        </button>
      )}

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-4xl overflow-hidden rounded-[24px] bg-white shadow-xl flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
              <Text.H2>Select Media Asset</Text.H2>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Toolbar */}
            <div className="flex flex-col gap-3 border-b border-neutral-50 bg-neutral-50/50 px-6 py-3 sm:flex-row sm:items-center justify-between">
              {/* Search */}
              <div className="relative max-w-xs flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  placeholder="Search image filename…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-[24px] border border-neutral-200 bg-white py-1.5 pl-9 pr-4 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {/* Upload input in modal */}
              <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-primary-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-700 transition-colors">
                <Upload size={14} />
                <span>Upload New</span>
                <input
                  type="file"
                  accept={accept}
                  onChange={handleFileUpload}
                  className="sr-only"
                  disabled={uploadMedia.isPending}
                />
              </label>
            </div>

            {/* Modal Content - Media Grid */}
            <div className="flex-1 overflow-y-auto p-6 min-h-[300px]">
              {isLoading ? (
                <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="aspect-square animate-pulse rounded-2xl bg-neutral-100" />
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <ImageIcon size={40} className="text-neutral-300 mb-2" />
                  <Text.Body className="font-semibold text-neutral-500">No images available</Text.Body>
                  <Text.Caption className="mt-1">Upload a new image file to begin.</Text.Caption>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
                  {items.map((item) => {
                    const isSelected = selectedItem?.id === item.id
                    const fileUrl = item.file_url || `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/storage/${item.file_path}`
                    const thumbUrl = item.thumbnail_300_url || fileUrl

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item)}
                        className={`group relative aspect-square w-full overflow-hidden rounded-2xl border bg-neutral-50 transition-all ${
                          isSelected
                            ? 'border-primary-600 ring-2 ring-primary-500'
                            : 'border-neutral-100 hover:border-neutral-300'
                        }`}
                      >
                        <img
                          src={thumbUrl}
                          alt={item.original_filename}
                          className="h-full w-full object-cover"
                        />
                        {isSelected && (
                          <div className="absolute inset-0 bg-primary-600/10 flex items-center justify-center">
                            <div className="rounded-full bg-primary-600 p-1 text-white shadow-sm">
                              <Check size={14} strokeWidth={3} />
                            </div>
                          </div>
                        )}
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Text.Caption className="text-[10px] text-white line-clamp-1 font-semibold block text-left">
                            {item.original_filename}
                          </Text.Caption>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between border-t border-neutral-100 bg-neutral-50/50 px-6 py-4">
              {/* Pagination info */}
              <div className="flex items-center gap-1">
                {meta && totalPages > 1 && (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="rounded-lg border border-neutral-200 bg-white p-1 text-slate-600 hover:bg-neutral-50 disabled:opacity-40"
                    >
                      <X size={12} className="rotate-90" />
                    </button>
                    <Text.Caption className="px-2 py-0.5">
                      {page} / {totalPages}
                    </Text.Caption>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="rounded-lg border border-neutral-200 bg-white p-1 text-slate-600 hover:bg-neutral-50 disabled:opacity-40"
                    >
                      <X size={12} className="-rotate-90" />
                    </button>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-neutral-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!selectedItem}
                  onClick={handleConfirm}
                  className="rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  Select Asset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}