import { useState } from 'react'
import { Navigation, Trash2, Plus, Check, X, Settings, Layers, GripVertical } from 'lucide-react'
import { clsx } from 'clsx'
import type { MenuData, MenuPosition } from '@/shared/types'
import { useMenuList, useMenuMutations } from '../hooks/useMenus'
import { MenuEditorPanel } from './MenuEditorPanel'

// ── Position badge ────────────────────────────────────────────────────────────

function PositionBadge({ position }: { position: MenuPosition }) {
  if (position === 'header')
    return (
      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
        Header
      </span>
    )
  if (position === 'footer')
    return (
      <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
        Footer
      </span>
    )
  if (position === 'sidebar')
    return (
      <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">
        Sidebar
      </span>
    )
  return (
    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-500">
      Unassigned
    </span>
  )
}

// ── Premium menu card component ─────────────────────────────────────────────────

function MenuCard({
  menu,
  isSelected,
  onClick,
  onDelete,
}: {
  menu: MenuData
  isSelected: boolean
  onClick: () => void
  onDelete: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        'group relative w-full border p-4 text-left transition-colors duration-150',
        isSelected
          ? 'border-[#101D35] border-l-[3px] bg-white shadow-[0_2px_10px_rgba(16,29,53,0.06)]'
          : 'border-[#A7B5C4]/50 bg-white hover:border-[#3C7892]/70',
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={clsx(
              'flex h-8 w-8 shrink-0 items-center justify-center border',
              isSelected
                ? 'border-[#101D35] bg-[#101D35] text-[#F6F7F5]'
                : 'border-[#A7B5C4]/50 bg-[#F6F7F5] text-[#101D35]',
            )}
          >
            <Navigation size={14} />
          </div>
          <h3 className="text-sm font-bold tracking-[-0.02em] text-[#101D35] truncate">
            {menu.name}
          </h3>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
          className="p-1.5 text-slate-500 opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 transition-all shrink-0"
          aria-label="Hapus menu"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Content */}
      <div className="flex items-center justify-between gap-2">
        <PositionBadge position={menu.position} />
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
          <Layers size={12} className="text-slate-500" />
          <span>{menu.items_count || 0} item</span>
        </div>
      </div>
    </button>
  )
}

// ── Inline new menu form ──────────────────────────────────────────────────────

function NewMenuForm({
  onSave,
  onCancel,
}: {
  onSave: (name: string) => void
  onCancel: () => void
}) {
  const [name, setName] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (trimmed) onSave(trimmed)
  }

  return (
    <div className="rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50 p-4">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label htmlFor="menu-name" className="block text-xs font-medium text-neutral-600 mb-1">
            Menu Name
          </label>
          <input
            id="menu-name"
            autoFocus
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter menu name..."
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            onKeyDown={(e) => e.key === 'Escape' && onCancel()}
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={!name.trim()}
            className="flex-1 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-40 transition-colors"
          >
            <Check size={14} className="mr-1 inline" />
            Create Menu
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      </form>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function MenusPage() {
  const { data: menus = [], isLoading } = useMenuList()
  const { createMenu, deleteMenu } = useMenuMutations()
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [showNewForm, setShowNewForm] = useState(false)

  const selectedMenu = menus.find((m) => m.id === selectedId) ?? null

  async function handleCreate(name: string) {
    const created = await createMenu.mutateAsync(name)
    setShowNewForm(false)
    setSelectedId(created.id)
  }

  function handleDelete(menu: MenuData) {
    if (!window.confirm(`Delete menu "${menu.name}"? All items will be removed.`)) return
    if (selectedId === menu.id) setSelectedId(null)
    deleteMenu.mutate(menu.id)
  }

  // Group menus by position for better organization
  const menusByPosition = {
    header: menus.filter(m => m.position === 'header'),
    sidebar: menus.filter(m => m.position === 'sidebar'),
    footer: menus.filter(m => m.position === 'footer'),
    unassigned: menus.filter(m => m.position === null),
  }

  return (
    <div className="flex h-full flex-col">
      {/* Enhanced page header */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-bold tracking-[-0.03em] text-[#101D35]">Menu Navigasi</h1>
            <p className="mt-1 text-sm font-medium tracking-[-0.015em] text-slate-600">
              Kelola struktur menu header, sidebar, dan footer dengan drag &amp; drop
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="border border-[#A7B5C4]/50 bg-white px-3 py-1.5 text-xs font-semibold tracking-[-0.015em] text-slate-700">
              {menus.length} Menu
            </div>
          </div>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="flex flex-1 flex-col lg:flex-row gap-6 overflow-hidden">
        {/* Left — menu list with enhanced layout */}
        <div className="w-full lg:w-80 shrink-0 flex flex-col">
          {/* New menu button */}
          <button
            type="button"
            onClick={() => setShowNewForm(true)}
            className="mb-4 flex items-center justify-center gap-2 border border-dashed border-[#101D35]/40 bg-white px-4 py-3 text-sm font-semibold tracking-[-0.015em] text-[#101D35] hover:border-[#101D35] hover:bg-[#101D35] hover:text-white transition-colors"
          >
            <Plus size={16} />
            Buat Menu Baru
          </button>

          {/* Inline create form */}
          {showNewForm && (
            <div className="mb-4">
              <NewMenuForm
                onSave={handleCreate}
                onCancel={() => setShowNewForm(false)}
              />
            </div>
          )}

          {/* Menu cards organized by position */}
          <div className="flex-1 overflow-y-auto space-y-4 scrollbar-thin pr-2">
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-24 animate-pulse rounded-2xl bg-neutral-100" />
                ))}
              </div>
            ) : menus.length === 0 && !showNewForm ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="rounded-full bg-neutral-100 p-3 mb-4">
                  <Navigation size={24} strokeWidth={1.5} className="text-neutral-400" />
                </div>
                <h3 className="text-sm font-medium text-neutral-900 mb-1">No menus yet</h3>
                <p className="text-xs text-neutral-500 mb-4">
                  Create your first menu to get started
                </p>
                <button
                  onClick={() => setShowNewForm(true)}
                  className="rounded-lg bg-primary-600 px-4 py-2 text-xs font-medium text-white hover:bg-primary-700 transition-colors"
                >
                  Create Menu
                </button>
              </div>
            ) : (
              <>
                {/* Header Menus */}
                {menusByPosition.header.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="flex items-center gap-2 text-xs font-semibold text-blue-700 uppercase tracking-wider">
                      <div className="h-1 w-1 rounded-full bg-blue-500"></div>
                      Header Menus
                    </h3>
                    <div className="space-y-2">
                      {menusByPosition.header.map((menu) => (
                        <MenuCard
                          key={menu.id}
                          menu={menu}
                          isSelected={selectedId === menu.id}
                          onClick={() => setSelectedId(menu.id)}
                          onDelete={() => handleDelete(menu)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Sidebar Menus */}
                {menusByPosition.sidebar.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="flex items-center gap-2 text-xs font-semibold text-purple-700 uppercase tracking-wider">
                      <div className="h-1 w-1 rounded-full bg-purple-500"></div>
                      Sidebar Menus
                    </h3>
                    <div className="space-y-2">
                      {menusByPosition.sidebar.map((menu) => (
                        <MenuCard
                          key={menu.id}
                          menu={menu}
                          isSelected={selectedId === menu.id}
                          onClick={() => setSelectedId(menu.id)}
                          onDelete={() => handleDelete(menu)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Footer Menus */}
                {menusByPosition.footer.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="flex items-center gap-2 text-xs font-semibold text-green-700 uppercase tracking-wider">
                      <div className="h-1 w-1 rounded-full bg-green-500"></div>
                      Footer Menus
                    </h3>
                    <div className="space-y-2">
                      {menusByPosition.footer.map((menu) => (
                        <MenuCard
                          key={menu.id}
                          menu={menu}
                          isSelected={selectedId === menu.id}
                          onClick={() => setSelectedId(menu.id)}
                          onDelete={() => handleDelete(menu)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Unassigned Menus */}
                {menusByPosition.unassigned.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="flex items-center gap-2 text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                      <div className="h-1 w-1 rounded-full bg-neutral-400"></div>
                      Unassigned Menus
                    </h3>
                    <div className="space-y-2">
                      {menusByPosition.unassigned.map((menu) => (
                        <MenuCard
                          key={menu.id}
                          menu={menu}
                          isSelected={selectedId === menu.id}
                          onClick={() => setSelectedId(menu.id)}
                          onDelete={() => handleDelete(menu)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right — enhanced editor panel */}
        <div className="flex-1 min-w-0 rounded-3xl border border-neutral-200 bg-white overflow-hidden shadow-sm">
          {selectedMenu ? (
            <MenuEditorPanel key={selectedMenu.id} menu={selectedMenu} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-center p-8">
              <div className="rounded-full bg-gradient-to-br from-neutral-100 to-neutral-200 p-6 mb-6">
                <Settings size={32} strokeWidth={1.5} className="text-neutral-400" />
              </div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-2">
                Select a menu to edit
              </h3>
              <p className="text-sm text-neutral-500 max-w-md mb-6">
                Choose a menu from the left sidebar to manage its items, configure positions, 
                and organize navigation with drag & drop functionality.
              </p>
              {menus.length === 0 && (
                <button
                  onClick={() => setShowNewForm(true)}
                  className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors"
                >
                  Create Your First Menu
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
