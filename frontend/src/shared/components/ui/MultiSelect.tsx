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
  placeholder = "Select options...",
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
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-neutral-700">
          {label}
        </label>
      )}
      
      <div className="relative" ref={dropdownRef}>
        {/* Selected items */}
        {safeValue.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1">
            {safeValue.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1 rounded-full bg-primary-100 px-2 py-1 text-sm text-primary-800"
              >
                {item.name}
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  className="text-primary-600 hover:text-primary-800"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Input */}
        <div
          className="flex min-h-[44px] w-full cursor-text items-center rounded-xl border border-neutral-300 bg-white px-3 py-2 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20"
          onClick={() => setIsOpen(true)}
        >
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => setIsOpen(true)}
            placeholder={value.length === 0 ? placeholder : "Search or add more..."}
            className="flex-1 border-0 bg-transparent p-0 text-sm focus:outline-none"
          />
          <ChevronDown 
            size={16} 
            className={`text-neutral-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </div>

        {/* Dropdown */}
        {isOpen && (
          <div className="absolute z-10 mt-1 w-full rounded-xl border border-neutral-200 bg-white shadow-lg">
            <div className="max-h-60 overflow-y-auto p-1">
              {filteredOptions.length === 0 && !showCreateOption ? (
                <div className="px-3 py-2 text-sm text-neutral-500">
                  {searchTerm ? 'No options found' : 'No more options available'}
                </div>
              ) : (
                <>
                  {filteredOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleSelect(option)}
                      className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm hover:bg-neutral-100 focus:bg-neutral-100 focus:outline-none"
                    >
                      {option.name}
                    </button>
                  ))}
                  
                  {showCreateOption && (
                    <button
                      type="button"
                      onClick={handleCreate}
                      disabled={isCreating}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-primary-600 hover:bg-primary-50 focus:bg-primary-50 focus:outline-none disabled:opacity-50"
                    >
                      <Plus size={14} />
                      Create "{searchTerm}"
                      {isCreating && <span className="text-xs">(Creating...)</span>}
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