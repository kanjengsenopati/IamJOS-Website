import type { LucideIcon } from 'lucide-react'
import { clsx } from 'clsx'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: number | undefined
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'yellow' | 'gray'
}

const colorMap: Record<NonNullable<StatCardProps['color']>, string> = {
  blue:   'border-[#3C7892]/30 bg-[#3C7892]/10 text-[#3C7892]',
  green:  'border-emerald-600/30 bg-emerald-600/10 text-emerald-700',
  purple: 'border-[#101D35]/20 bg-[#101D35]/5 text-[#101D35]',
  orange: 'border-[#B49A68]/40 bg-[#B49A68]/15 text-[#101D35]',
  yellow: 'border-[#B49A68]/40 bg-[#B49A68]/10 text-[#101D35]',
  gray:   'border-[#A7B5C4]/50 bg-[#F6F7F5] text-slate-600',
}

export function StatCard({ icon: Icon, label, value, color = 'blue' }: StatCardProps) {
  const iconClasses = colorMap[color]

  return (
    <div className="flex flex-col gap-3 border border-[#A7B5C4]/50 bg-white p-5">
      {/* Top row: Label (1 line) + Icon */}
      <div className="flex items-center justify-between gap-2 min-w-0">
        <p
          className="min-w-0 flex-1 whitespace-nowrap truncate text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600"
          title={label}
        >
          {label}
        </p>
        <div className={clsx('flex h-8 w-8 shrink-0 items-center justify-center border', iconClasses)}>
          <Icon size={16} aria-hidden="true" />
        </div>
      </div>

      {/* Value */}
      {value === undefined ? (
        <div className="h-8 w-16 animate-pulse bg-[#F6F7F5]" aria-hidden="true" />
      ) : (
        <p className="text-2xl font-bold tabular-nums tracking-[-0.03em] text-[#101D35]">
          {value.toLocaleString()}
        </p>
      )}
    </div>
  )
}
