import { clsx } from 'clsx'
import type { UserRole } from '@/shared/types'

const roleColors: Record<UserRole, string> = {
  super_admin: 'bg-rose-100 text-rose-700',
  admin: 'bg-orange-100 text-orange-700',
  editor: 'bg-blue-100 text-blue-700',
  viewer: 'bg-neutral-100 text-neutral-600',
}

const roleLabels: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  editor: 'Editor',
  viewer: 'Pengamat',
}

export function RoleBadge({ role }: { role: UserRole }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        roleColors[role],
      )}
    >
      {roleLabels[role]}
    </span>
  )
}
