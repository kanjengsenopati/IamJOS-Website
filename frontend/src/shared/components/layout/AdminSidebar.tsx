import { NavLink } from 'react-router-dom'
import { clsx } from 'clsx'
import {
  LayoutDashboard, FileText, File, Image,
  Users, Tag, FolderOpen, Settings, Home, X, Navigation,
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { getPrimaryRole } from '@/shared/types'

// Group 1 — Content
const contentItems = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Posts', to: '/admin/posts', icon: FileText },
  { label: 'Pages', to: '/admin/pages', icon: File },
  { label: 'Homepage', to: '/admin/homepage', icon: Home },
  { label: 'Media', to: '/admin/media', icon: Image },
  { label: 'Menus', to: '/admin/menus', icon: Navigation },
]

// Group 2 — Organize
const organizeItems = [
  { label: 'Categories', to: '/admin/categories', icon: FolderOpen },
  { label: 'Tags', to: '/admin/tags', icon: Tag },
]

// Group 3 — Config (Settings always present; Users is admin+ only)
const settingsItem = { label: 'Settings', to: '/admin/settings', icon: Settings }
const usersItem = { label: 'Users', to: '/admin/users', icon: Users }

interface AdminSidebarProps {
  open: boolean
  onClose: () => void
}

function NavItem({ label, to, icon: Icon }: { label: string; to: string; icon: React.ElementType }) {
  return (
    <li>
      <NavLink
        to={to}
        className={({ isActive }) =>
          clsx(
            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150',
            isActive
              ? 'bg-primary-600 text-white'
              : 'text-neutral-400 hover:bg-neutral-800 hover:text-white',
          )
        }
      >
        <Icon size={18} aria-hidden="true" />
        {label}
      </NavLink>
    </li>
  )
}

export function AdminSidebar({ open, onClose }: AdminSidebarProps) {
  const { user } = useAuthStore()
  const primaryRole = user ? getPrimaryRole(user) : null
  const canManageUsers = primaryRole === 'super_admin' || primaryRole === 'admin'

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-neutral-900 transition-transform duration-300 lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Admin navigation"
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
              <span className="text-xs font-bold text-white">CMS</span>
            </div>
            <span className="text-sm font-semibold text-white">WordPress CMS</span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden rounded-lg p-1 text-neutral-400 hover:text-white hover:bg-neutral-800"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 scrollbar-thin" aria-label="Admin menu">
          <ul className="space-y-0.5 px-3">
            {/* Group 1 — Content */}
            {contentItems.map((item) => (
              <NavItem key={item.to} {...item} />
            ))}

            {/* Separator between Content and Organize */}
            <li className="my-2 border-t border-neutral-800" />

            {/* Group 2 — Organize */}
            {organizeItems.map((item) => (
              <NavItem key={item.to} {...item} />
            ))}

            {/* Separator between Organize and Config */}
            <li className="my-2 border-t border-neutral-800" />

            {/* Group 3 — Config */}
            {canManageUsers && <NavItem {...usersItem} />}
            <NavItem {...settingsItem} />
          </ul>
        </nav>

        {/* User info */}
        {user && (
          <div className="border-t border-neutral-800 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white uppercase">
                {user.name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">{user.name}</p>
                <p className="truncate text-xs text-neutral-400 capitalize">{primaryRole ?? ''}</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  )
}
