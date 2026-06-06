import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Menu, X, ChevronDown } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { publicApiClient } from '@/api/client'
import type { ApiSuccessResponse, MenuData, MenuItemData } from '@/shared/types'

export function PublicHeader() {
  const [query, setQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null)
  const navigate = useNavigate()

  // Fetch header menu dynamically
  const { data: headerMenu } = useQuery({
    queryKey: ['public-menu', 'header'],
    queryFn: () =>
      publicApiClient
        .get<ApiSuccessResponse<MenuData>>('/menus/header')
        .then((res) => res.data.data)
        .catch(() => null), // Gracefully handle if no menu exists
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`)
      setMobileOpen(false)
    }
  }

  const menuItems = headerMenu?.items ?? []

  return (
    <header className="sticky top-0 z-20 border-b border-neutral-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-bold text-neutral-900">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
            <span className="text-xs font-bold text-white">IJ</span>
          </div>
          <span className="hidden sm:block">IamJOS</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
          {menuItems.map((item: MenuItemData) => {
            const hasChildren = item.children && item.children.length > 0
            
            return (
              <div
                key={item.id}
                className="relative"
                onMouseEnter={() => hasChildren && setActiveDropdown(item.id)}
                onMouseLeave={() => hasChildren && setActiveDropdown(null)}
              >
                {hasChildren ? (
                  <button
                    type="button"
                    className="flex items-center gap-1 text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors py-2"
                  >
                    <span>{item.label}</span>
                    <ChevronDown size={14} className="text-neutral-400" />
                  </button>
                ) : (
                  <Link
                    to={item.url}
                    className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors py-2 block"
                  >
                    {item.label}
                  </Link>
                )}

                {/* Dropdown Items (level 2) */}
                {hasChildren && activeDropdown === item.id && (
                  <div className="absolute left-0 top-full w-48 rounded-xl bg-white p-2 shadow-lg border border-neutral-100 animate-in fade-in slide-in-from-top-1 duration-100">
                    {item.children.map((child: MenuItemData) => (
                      <Link
                        key={child.id}
                        to={child.url}
                        className="block rounded-lg px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 transition-colors"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 max-w-xs md:flex">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={16} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search posts..."
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              aria-label="Search"
            />
          </div>
        </form>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 md:hidden"
          aria-label="Toggle mobile menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-neutral-100 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {menuItems.map((item: MenuItemData) => {
              const hasChildren = item.children && item.children.length > 0
              return (
                <div key={item.id} className="space-y-1">
                  {hasChildren ? (
                    <>
                      <div className="px-3 py-2 text-sm font-semibold text-neutral-400 uppercase tracking-wider">
                        {item.label}
                      </div>
                      <div className="pl-4 flex flex-col gap-1">
                        {item.children.map((child: MenuItemData) => (
                          <Link
                            key={child.id}
                            to={child.url}
                            onClick={() => setMobileOpen(false)}
                            className="rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 block"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </>
                  ) : (
                    <Link
                      to={item.url}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 block"
                    >
                      {item.label}
                    </Link>
                  )}
                </div>
              )
            })}
          </nav>
          <form onSubmit={handleSearch} className="mt-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </form>
        </div>
      )}
    </header>
  )
}
