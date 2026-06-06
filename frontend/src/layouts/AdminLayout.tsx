import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { AdminSidebar } from '@/shared/components/layout/AdminSidebar'
import { AdminHeader } from '@/shared/components/layout/AdminHeader'

export default function AdminLayout() {
  // On mobile (< lg) sidebar starts closed; CSS handles desktop via lg:translate-x-0
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden bg-neutral-50">
      {/* Skip to main content (accessibility) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Sidebar */}
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminHeader onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main
          id="main-content"
          className="flex-1 overflow-y-auto p-6 scrollbar-thin"
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}
