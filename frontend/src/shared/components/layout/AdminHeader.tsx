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
  '/admin/dashboard': 'Dasbor',
  '/admin/posts': 'Artikel & Berita',
  '/admin/pages': 'Halaman Statis',
  '/admin/homepage': 'Beranda',
  '/admin/media': 'Pustaka Media',
  '/admin/menus': 'Menu Navigasi',
  '/admin/categories': 'Kategori',
  '/admin/tags': 'Tag',
  '/admin/users': 'Pengguna',
  '/admin/settings': 'Pengaturan',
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
    toast.success('Berhasil keluar dari sesi')
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-[#A7B5C4]/40 bg-white/90 backdrop-blur-md px-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 text-slate-600 hover:bg-[#F6F7F5] hover:text-[#101D35] lg:hidden"
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>
        <button
          onClick={onMenuClick}
          className="hidden p-2 text-slate-600 hover:bg-[#F6F7F5] hover:text-[#101D35] lg:flex"
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>

        {/* Breadcrumb / page title */}
        <h1 className="font-serif text-lg font-medium tracking-[-0.02em] text-[#101D35] hidden sm:block">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Notifications (placeholder) */}
        <button
          className="relative p-2 text-slate-600 hover:bg-[#F6F7F5] hover:text-[#101D35]"
          aria-label="Notifications"
        >
          <Bell size={18} />
        </button>

        {/* User menu */}
        <div className="flex items-center gap-2.5 px-3 py-1.5 text-sm">
          <div className="flex h-7 w-7 items-center justify-center border border-[#B49A68] bg-[#101D35] text-xs font-bold text-[#F6F7F5] uppercase">
            {user?.name.charAt(0) ?? 'U'}
          </div>
          <span className="hidden font-medium tracking-[-0.015em] text-[#101D35] sm:block">
            {user?.name}
          </span>
        </div>

        {/* Profile link */}
        <a
          href="/admin/settings"
          className="p-2 text-slate-600 hover:bg-[#F6F7F5] hover:text-[#101D35]"
          aria-label="Profile settings"
        >
          <User size={18} />
        </a>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
          aria-label="Logout"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  )
}
