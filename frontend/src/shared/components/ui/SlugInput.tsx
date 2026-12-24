import { useState, useEffect } from 'react'
import { Pencil, Check } from 'lucide-react'

interface Props {
  value: string
  onChange: (slug: string) => void
  title: string
  disabled?: boolean
}

function generateSlug(title: string = ''): string {
  return String(title || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function SlugInput({ value = '', onChange, title = '', disabled }: Props) {
  const safeValue = value ?? ''
  const safeTitle = title ?? ''
  const [isManual, setIsManual] = useState(false)
  const [inputValue, setInputValue] = useState(safeValue)

  // Auto-generate when title changes and we're in auto mode
  useEffect(() => {
    if (!isManual) {
      const generated = generateSlug(safeTitle)
      setInputValue(generated)
      onChange?.(generated)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeTitle, isManual])

  // Sync external value changes (e.g. when loading from server)
  useEffect(() => {
    if (safeValue !== inputValue) {
      setInputValue(safeValue)
      if (safeValue && !generateSlug(safeTitle).startsWith(safeValue.slice(0, 5))) {
        // The external value doesn't match the auto-generated one, so switch to manual
        setIsManual(true)
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeValue])

  const handleManualChange = (raw: string) => {
    // Only allow lowercase letters, digits, hyphens
    const sanitized = raw.toLowerCase().replace(/[^a-z0-9-]/g, '')
    setInputValue(sanitized)
    onChange(sanitized)
  }

  const handleEnableManual = () => {
    if (!disabled) setIsManual(true)
  }

  const handleConfirmManual = () => {
    setIsManual(false)
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2.5">
        <span className="shrink-0 text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
          Slug:
        </span>
        {isManual ? (
          <div className="flex flex-1 items-center gap-1.5 min-w-0">
            <div className="flex-1 rounded-xl border border-blue-500 bg-white px-3 py-2 ring-2 ring-blue-100">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => handleManualChange(e.target.value)}
                disabled={disabled}
                className="w-full bg-transparent text-sm font-mono text-slate-800 outline-none"
                placeholder="slug-halaman-anda"
                autoFocus
              />
            </div>
            <button
              type="button"
              title="Simpan slug"
              onClick={handleConfirmManual}
              className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50 transition-colors"
            >
              <Check size={15} />
            </button>
          </div>
        ) : (
          <div className="flex flex-1 items-center gap-1.5 min-w-0">
            <span className="flex-1 truncate rounded-xl bg-slate-100 px-3.5 py-2 font-mono text-sm text-slate-700">
              {inputValue || <span className="text-slate-600 not-italic">dibuat-otomatis</span>}
            </span>
            {!disabled && (
              <button
                type="button"
                title="Ubah slug secara manual"
                onClick={handleEnableManual}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
              >
                <Pencil size={14} />
              </button>
            )}
          </div>
        )}
      </div>
      {!isManual && (
        <p className="pl-11 text-xs font-medium tracking-[-0.015em] text-slate-600">
          Dibuat otomatis dari judul
        </p>
      )}
      {isManual && (
        <p className="pl-11 text-xs font-medium tracking-[-0.015em] text-slate-600">
          Hanya huruf kecil, angka, dan tanda hubung (-) yang diperbolehkan.
        </p>
      )}
    </div>
  )
}
