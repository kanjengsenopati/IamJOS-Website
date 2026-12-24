import { useState, useRef, useEffect } from 'react'
import { ChevronDown, X, Plus } from 'lucide-react'

interface Option {
  id: number
  name: string
}

interface MultiSelectProps {
  options: Option[]
  value: Option[]
  onChange: (selected: Option[]) => void
  placeholder?: string
  label?: string
  allowCreate?: boolean
  onCreateNew?: (name: string) => Promise<Option>
}

export function MultiSelect({
  options = [],
  value = [],
  onChange,
  placeholder = "Pilih opsi...",
  label,
  allowCreate = false,
  onCreateNew,
}: MultiSelectProps) {
  const safeOptions = Array.isArray(options) ? options : []
  const safeValue = Array.isArray(value) ? value : []
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Filter options based on search term and exclude already selected
  const filteredOptions = safeOptions.filter(
    option =>
      option.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !safeValue.some(selected => selected.id === option.id)
  )

  // Show create option if search term doesn't match any existing option
  const showCreateOption = allowCreate && 
    searchTerm.trim() && 
    !safeOptions.some(opt => opt.name.toLowerCase() === searchTerm.trim().toLowerCase())

  const handleSelect = (option: Option) => {
    onChange?.([...safeValue, option])
    setSearchTerm('')
  }

  const handleRemove = (optionId: number) => {
    onChange?.(safeValue.filter(item => item.id !== optionId))
  }

  const handleCreate = async () => {
    if (!onCreateNew || !searchTerm.trim()) return
    
    try {
      setIsCreating(true)
      const newOption = await onCreateNew(searchTerm.trim())
      onChange?.([...safeValue, newOption])
      setSearchTerm('')
    } catch (error) {
      console.error('Failed to create new option:', error)
    } finally {
      setIsCreating(false)
    }
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setSearchTerm('')
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="space-y-2.5">
      {label && (
        <label className="block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
          {label}
        </label>
      )}
      
      <div className="relative" ref={dropdownRef}>
        {/* Selected items */}
        {safeValue.length > 0 && (
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {safeValue.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/10 px-2.5 py-1 text-xs font-semibold tracking-[-0.015em] text-blue-700"
              >
                {item.name}
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Input */}
        <div
          className="flex min-h-[44px] w-full cursor-text items-center rounded-xl border border-slate-200 bg-white px-3.5 py-2 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/20"
          onClick={() => setIsOpen(true)}
        >
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => setIsOpen(true)}
            placeholder={safeValue.length === 0 ? placeholder : "Cari atau tambah lainnya..."}
            className="flex-1 border-0 bg-transparent p-0 text-sm font-medium tracking-[-0.015em] text-slate-800 placeholder:text-slate-500 focus:outline-none"
          />
          <ChevronDown 
            size={16} 
            className={`text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </div>

        {/* Dropdown */}
        {isOpen && (
          <div className="absolute z-10 mt-1.5 w-full rounded-2xl border border-slate-200 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
            <div className="max-h-60 overflow-y-auto p-1.5">
              {filteredOptions.length === 0 && !showCreateOption ? (
                <div className="px-3 py-2 text-xs font-medium tracking-[-0.015em] text-slate-600">
                  {searchTerm ? 'Opsi tidak ditemukan' : 'Tidak ada opsi tersisa'}
                </div>
              ) : (
                <>
                  {filteredOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleSelect(option)}
                      className="flex w-full items-center rounded-xl px-3 py-2 text-left text-sm font-medium tracking-[-0.015em] text-slate-700 hover:bg-slate-100 focus:bg-slate-100 focus:outline-none"
                    >
                      {option.name}
                    </button>
                  ))}
                  
                  {showCreateOption && (
                    <button
                      type="button"
                      onClick={handleCreate}
                      disabled={isCreating}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold tracking-[-0.015em] text-blue-600 hover:bg-blue-50 focus:bg-blue-50 focus:outline-none disabled:opacity-50"
                    >
                      <Plus size={14} />
                      Buat &ldquo;{searchTerm}&rdquo;
                      {isCreating && <span className="text-xs">(Membuat...)</span>}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}