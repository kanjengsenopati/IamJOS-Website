import { Menu, Bell, LogOut, User } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { apiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import toast from 'react-hot-toast'

interface AdminHeaderProps {
  onMenuClick: () => void
}

const PATH_TITLES: Record<string, string> = {
  '/admin/dashboard': 'Dashboard',
  '/admin/posts': 'Posts',
  '/admin/pages': 'Pages',
  '/admin/homepage': 'Homepage',
  '/admin/media': 'Media',
  '/admin/menus': 'Menus',
  '/admin/categories': 'Categories',
  '/admin/tags': 'Tags',
  '/admin/users': 'Users',
  '/admin/settings': 'Settings',
}

function getPageTitle(pathname: string): string {
  // Exact match first
  if (PATH_TITLES[pathname]) return PATH_TITLES[pathname]
  // Prefix match for nested routes (e.g. /admin/posts/new, /admin/posts/123/edit)
  const entry = Object.entries(PATH_TITLES).find(([path]) => pathname.startsWith(path + '/'))
  return entry ? entry[1] : 'Admin'
}

export function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  const { user, logout } = useAuthStore()
  const location = useLocation()
  const pageTitle = getPageTitle(location.pathname)

  const handleLogout = async () => {
    try {
      await apiClient.post(ENDPOINTS.AUTH.LOGOUT)
    } catch {
      // Proceed even if request fails
    } finally {
      logout()
    }
    toast.success('Logged out successfully')
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 lg:hidden"
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>
        <button
          onClick={onMenuClick}
          className="hidden rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 lg:flex"
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>

        {/* Breadcrumb / page title */}
        <h1 className="text-sm font-semibold text-neutral-700 hidden sm:block">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Notifications (placeholder) */}
        <button
          className="relative rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
          aria-label="Notifications"
        >
          <Bell size={20} />
        </button>

        {/* User menu */}
        <div className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white uppercase">
            {user?.name.charAt(0) ?? 'U'}
          </div>
          <span className="hidden font-medium text-neutral-700 sm:block">{user?.name}</span>
        </div>

        {/* Profile link */}
        <a
          href="/admin/settings"
          className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
          aria-label="Profile settings"
        >
          <User size={20} />
        </a>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="rounded-lg p-2 text-neutral-500 hover:bg-red-50 hover:text-red-600"
          aria-label="Logout"
        >
          <LogOut size={20} />
        </button>
      </div>
    </header>
  )
}
