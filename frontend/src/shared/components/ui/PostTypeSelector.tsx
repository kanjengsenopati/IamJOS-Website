import { BookOpen, Newspaper, Calendar } from 'lucide-react'
import { clsx } from 'clsx'
import type { PostType } from '@/shared/types'

const postTypes: Array<{ type: PostType; label: string; icon: typeof BookOpen; description: string }> = [
  {
    type: 'blog',
    label: 'Blog Post',
    icon: BookOpen,
    description: 'Long-form articles and insights',
  },
  {
    type: 'news',
    label: 'News',
    icon: Newspaper,
    description: 'Updates and announcements',
  },
  {
    type: 'event',
    label: 'Event',
    icon: Calendar,
    description: 'Events with dates and locations',
  },
]

interface Props {
  value: PostType
  onChange: (type: PostType) => void
  disabled?: boolean
}

export function PostTypeSelector({ value, onChange, disabled }: Props) {
  return (
    <div className="space-y-2">
      <label className="label">Post Type</label>
      <div className="grid gap-2">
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
                'flex items-center gap-3 rounded-xl border p-3 text-left transition-all',
                isSelected
                  ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500'
                  : 'border-neutral-200 bg-white hover:border-neutral-300',
                disabled && 'opacity-50 cursor-not-allowed',
              )}
            >
              <Icon
                size={18}
                className={clsx(
                  isSelected ? 'text-primary-600' : 'text-neutral-400',
                )}
              />
              <div className="min-w-0 flex-1">
                <p
                  className={clsx(
                    'text-sm font-medium',
                    isSelected ? 'text-primary-900' : 'text-neutral-900',
                  )}
                >
                  {type.label}
                </p>
                <p className="text-xs text-neutral-500">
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