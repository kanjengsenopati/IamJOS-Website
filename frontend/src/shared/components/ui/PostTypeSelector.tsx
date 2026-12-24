import { BookOpen, Newspaper, Calendar } from 'lucide-react'
import { clsx } from 'clsx'
import type { PostType } from '@/shared/types'

const postTypes: Array<{ type: PostType; label: string; icon: typeof BookOpen; description: string }> = [
  {
    type: 'blog',
    label: 'Artikel Blog',
    icon: BookOpen,
    description: 'Artikel mendalam, opini, dan catatan ilmiah',
  },
  {
    type: 'news',
    label: 'Berita',
    icon: Newspaper,
    description: 'Pengumuman, pembaruan, dan rilis terbaru',
  },
  {
    type: 'event',
    label: 'Agenda',
    icon: Calendar,
    description: 'Jadwal kegiatan dengan tanggal dan lokasi',
  },
]

interface Props {
  value: PostType
  onChange: (type: PostType) => void
  disabled?: boolean
}

export function PostTypeSelector({ value, onChange, disabled }: Props) {
  return (
    <div className="space-y-3">
      <label className="label">Jenis Konten</label>
      <div className="grid gap-2.5">
        {postTypes.map((type) => {
          const Icon = type.icon
          const isSelected = value === type.type
          return (
            <button
              key={type.type}
              type="button"
              disabled={disabled}
              onClick={() => onChange(type.type)}
              className={clsx(
                'flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all',
                isSelected
                  ? 'border-blue-600 bg-blue-600/5 ring-1 ring-blue-600'
                  : 'border-slate-200 bg-white hover:border-slate-300',
                disabled && 'opacity-50 cursor-not-allowed',
              )}
            >
              <Icon
                size={18}
                className={clsx(
                  'shrink-0',
                  isSelected ? 'text-blue-600' : 'text-slate-500',
                )}
              />
              <div className="min-w-0 flex-1">
                <p
                  className={clsx(
                    'text-sm font-semibold tracking-[-0.015em]',
                    isSelected ? 'text-slate-900' : 'text-slate-800',
                  )}
                >
                  {type.label}
                </p>
                <p className="mt-0.5 text-xs font-medium tracking-[-0.015em] text-slate-600">
                  {type.description}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}