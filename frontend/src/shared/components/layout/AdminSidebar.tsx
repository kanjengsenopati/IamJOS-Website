import { NavLink } from 'react-router-dom'
import { clsx } from 'clsx'
import {
  LayoutDashboard,
  FileText,
  File,
  Image,
  Users,
  Tag,
  FolderOpen,
  Settings,
  Home,
  X,
  Navigation,
  HelpCircle,
  Inbox,
  BookOpen,
  GitBranch,
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { getPrimaryRole } from '@/shared/types'

interface NavItemConfig {
  label: string
  to: string
  icon: React.ElementType
}

interface NavGroupConfig {
  title: string
  items: NavItemConfig[]
}

interface AdminSidebarProps {
  open: boolean
  onClose: () => void
}

function NavItem({
  label,
  to,
  icon: Icon,
  onNavigate,
}: NavItemConfig & { onNavigate: () => void }) {
  return (
    <li>
      <NavLink
        to={to}
        onClick={onNavigate}
        className={({ isActive }) =>
          clsx(
            'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium tracking-[-0.015em] transition-colors duration-150',
            isActive
              ? 'bg-[#3C7892] text-white shadow-sm'
              : 'text-[#CBD5E1] hover:bg-white/5 hover:text-[#F6F7F5]',
          )
        }
      >
        <Icon size={18} className="shrink-0" aria-hidden="true" />
        <span className="truncate">{label}</span>
      </NavLink>
    </li>
  )
}

export function AdminSidebar({ open, onClose }: AdminSidebarProps) {
  const { user } = useAuthStore()
  const primaryRole = user ? getPrimaryRole(user) : null
  const isSuperAdmin = primaryRole === 'super_admin'
  const isAdmin = isSuperAdmin || primaryRole === 'admin'
  const canEditContent = isAdmin || primaryRole === 'editor'

  const navGroups: NavGroupConfig[] = [
    {
      title: 'Utama',
      items: [{ label: 'Dasbor', to: '/admin/dashboard', icon: LayoutDashboard }],
    },
    ...(canEditContent
      ? [
          {
            title: 'Konten & Taksonomi',
            items: [
              { label: 'Artikel & Berita', to: '/admin/posts', icon: FileText },
              { label: 'Halaman Statis', to: '/admin/pages', icon: File },
              { label: 'Dokumentasi', to: '/admin/docs', icon: BookOpen },
              { label: 'Versi Rilis', to: '/admin/versions', icon: GitBranch },
              { label: 'FAQ', to: '/admin/faqs', icon: HelpCircle },
              { label: 'Permintaan Demo', to: '/admin/demo-requests', icon: Inbox },
              { label: 'Kategori', to: '/admin/categories', icon: FolderOpen },
              { label: 'Tag', to: '/admin/tags', icon: Tag },
              { label: 'Pustaka Media', to: '/admin/media', icon: Image },
            ],
          },
        ]
      : []),
    ...(isAdmin
      ? [
          {
            title: 'Tampilan & Navigasi',
            items: [
              { label: 'Beranda', to: '/admin/homepage', icon: Home },
              { label: 'Menu Navigasi', to: '/admin/menus', icon: Navigation },
            ],
          },
        ]
      : []),
    ...(isAdmin || isSuperAdmin
      ? [
          {
            title: 'Sistem & Akses',
            items: [
              ...(isAdmin ? [{ label: 'Pengguna', to: '/admin/users', icon: Users }] : []),
              ...(isSuperAdmin
                ? [{ label: 'Pengaturan', to: '/admin/settings', icon: Settings }]
                : []),
            ],
          },
        ]
      : []),
  ]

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
          'fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-[#101D35] border-r border-[#A7B5C4]/20 transition-transform duration-300 lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Admin navigation"
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-[#A7B5C4]/20">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center border border-[#B49A68] bg-[#101D35]">
              <span className="font-serif text-xs font-semibold text-[#F6F7F5]">IJ</span>
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-sm font-bold tracking-[-0.025em] text-[#F6F7F5]">IamJOS</span>
              <span className="text-[10px] font-semibold uppercase tracking-[-0.015em] text-[#A7B5C4] mt-0.5">
                Panel Admin
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1 text-[#A7B5C4] hover:text-white hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 scrollbar-thin" aria-label="Admin menu">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68]">
                {group.title}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => (
                  <NavItem key={item.to} {...item} onNavigate={onClose} />
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* User info */}
        {user && (
          <div className="border-t border-[#A7B5C4]/20 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center border border-[#B49A68] bg-[#101D35] text-xs font-bold text-[#F6F7F5] uppercase shrink-0">
                {user.name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#F6F7F5]">{user.name}</p>
                <p className="truncate text-xs text-[#A7B5C4] capitalize">{primaryRole ?? ''}</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  )
}
