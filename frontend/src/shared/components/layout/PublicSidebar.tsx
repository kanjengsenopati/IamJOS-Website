import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, ExternalLink } from 'lucide-react'
import { publicApiClient } from '@/api/client'
import type { ApiSuccessResponse, MenuData, MenuItemData } from '@/shared/types'

export function PublicSidebar() {
  // Fetch sidebar menu dynamically
  const { data: sidebarMenu } = useQuery({
    queryKey: ['public-menu', 'sidebar'],
    queryFn: () =>
      publicApiClient
        .get<ApiSuccessResponse<MenuData>>('/menus/sidebar')
        .then((res) => res.data.data)
        .catch(() => null), // Gracefully handle if no menu exists
  })

  const menuItems = sidebarMenu?.items ?? []

  if (menuItems.length === 0) {
    return null
  }

  const isExternalUrl = (url: string) => {
    return url.startsWith('http://') || url.startsWith('https://')
  }

  return (
    <aside className="w-64 bg-white border-r border-neutral-100 p-4 h-full overflow-y-auto">
      <div className="space-y-6">
        {/* Sidebar title */}
        <div>
          <h2 className="text-lg font-semibold text-neutral-900 mb-1">
            {sidebarMenu?.name || 'Quick Navigation'}
          </h2>
          <div className="w-8 h-0.5 bg-gradient-to-r from-primary-500 to-primary-300 rounded-full"></div>
        </div>

        {/* Menu items */}
        <nav className="space-y-1">
          {menuItems.map((item: MenuItemData) => {
            const hasChildren = item.children && item.children.length > 0
            const isExternal = isExternalUrl(item.url)
            
            return (
              <div key={item.id} className="space-y-1">
                {hasChildren ? (
                  <>
                    {/* Parent item as category header */}
                    <div className="px-3 py-2 text-sm font-semibold text-neutral-700 uppercase tracking-wider flex items-center gap-2">
                      <span>{item.label}</span>
                      {isExternal && <ExternalLink size={12} className="text-neutral-400" />}
                    </div>
                    {/* Child items */}
                    <div className="space-y-1 pl-4">
                      {item.children.map((child: MenuItemData) => {
                        const childIsExternal = isExternalUrl(child.url)
                        return (
                          <Link
                            key={child.id}
                            to={child.url}
                            target={childIsExternal ? '_blank' : undefined}
                            rel={childIsExternal ? 'noopener noreferrer' : undefined}
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 transition-colors group"
                          >
                            <ChevronRight size={14} className="text-neutral-400 group-hover:text-primary-500 transition-colors" />
                            <span className="flex-1">{child.label}</span>
                            {childIsExternal && <ExternalLink size={12} className="text-neutral-400" />}
                          </Link>
                        )
                      })}
                    </div>
                  </>
                ) : (
                  /* Top-level item without children */
                  <Link
                    to={item.url}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-700 hover:bg-primary-50 hover:text-primary-700 transition-colors group"
                  >
                    <span className="flex-1">{item.label}</span>
                    {isExternal && <ExternalLink size={14} className="text-neutral-400 group-hover:text-primary-500 transition-colors" />}
                  </Link>
                )}
              </div>
            )
          })}
        </nav>

        {/* Optional sidebar footer */}
        <div className="pt-4 border-t border-neutral-100">
          <p className="text-xs text-neutral-500 text-center">
            Navigation menu managed via IamJOS CMS
          </p>
        </div>
      </div>
    </aside>
  )
}