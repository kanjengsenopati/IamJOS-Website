import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AdminSidebar } from '@/shared/components/layout/AdminSidebar'
import { AdminHeader } from '@/shared/components/layout/AdminHeader'
import { AdminErrorBoundary } from '@/shared/components/ui/AdminErrorBoundary'

export default function AdminLayout() {
  // On mobile (< lg) sidebar starts closed; CSS handles desktop via lg:translate-x-0
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="admin-sharp-theme fixed inset-0 flex h-[100dvh] w-screen overflow-hidden bg-[#F6F7F5] text-[#101D35] antialiased">
      {/* Skip to main content (accessibility) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[#101D35] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#F6F7F5]"
      >
        Skip to main content
      </a>

      {/* Sidebar */}
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content */}
      <div className="flex flex-1 flex-col min-w-0 min-h-0 overflow-hidden">
        <AdminHeader onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main
          id="main-content"
          className="flex-1 min-h-0 overflow-y-auto p-6 scrollbar-thin"
        >
          <AdminErrorBoundary resetKey={location.pathname + location.search}>
            <Outlet />
          </AdminErrorBoundary>
        </main>
      </div>
    </div>
  )
}
