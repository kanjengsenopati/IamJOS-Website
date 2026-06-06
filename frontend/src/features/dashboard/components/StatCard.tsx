import type { LucideIcon } from 'lucide-react'
import { clsx } from 'clsx'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: number | undefined
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'yellow' | 'gray'
}

const colorMap: Record<NonNullable<StatCardProps['color']>, string> = {
  blue:   'bg-blue-50 text-blue-600',
  green:  'bg-green-50 text-green-600',
  purple: 'bg-purple-50 text-purple-600',
  orange: 'bg-orange-50 text-orange-600',
  yellow: 'bg-yellow-50 text-yellow-600',
  gray:   'bg-neutral-100 text-neutral-500',
}

export function StatCard({ icon: Icon, label, value, color = 'blue' }: StatCardProps) {
  const iconClasses = colorMap[color]

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-neutral-100">
      {/* Icon container */}
      <div className={clsx('flex h-10 w-10 items-center justify-center rounded-xl', iconClasses)}>
        <Icon size={20} aria-hidden="true" />
      </div>

      {/* Value */}
      {value === undefined ? (
        <div className="h-8 w-16 animate-pulse rounded-lg bg-neutral-100" aria-hidden="true" />
      ) : (
        <p className="text-2xl font-bold tracking-tight text-neutral-900">
          {value.toLocaleString()}
        </p>
      )}

      {/* Label */}
      <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">{label}</p>
    </div>
  )
}
