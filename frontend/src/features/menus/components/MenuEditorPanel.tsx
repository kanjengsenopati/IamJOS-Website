import { useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Pencil, Trash2, Plus, ChevronRight, Navigation } from 'lucide-react'
import type { MenuData, MenuItemData, MenuPosition } from '@/shared/types'
import { useMenuDetail, useMenuMutations } from '../hooks/useMenus'
import { MenuItemFormModal } from './MenuItemFormModal'

// ── Position badge ────────────────────────────────────────────────────────────

function PositionBadge({ position }: { position: MenuPosition }) {
  if (position === 'header')
    return (
      <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
        Header
      </span>
    )
  if (position === 'footer')
    return (
      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
        Footer
      </span>
    )
  if (position === 'sidebar')
    return (
      <span className="inline-flex items-center rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-700">
        Sidebar
      </span>
    )
  return (
    <span className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-500">
      Unassigned
    </span>
  )
}

// ── Sortable item row ─────────────────────────────────────────────────────────

function SortableItemRow({
  item,
  onEdit,
  onDelete,
}: {
  item: MenuItemData
  onEdit: (item: MenuItemData) => void
  onDelete: (item: MenuItemData) => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} className="group">
      {/* Top-level item */}
      <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white px-4 py-3.5 shadow-sm hover:border-neutral-300 hover:shadow-md transition-all duration-200">
        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing touch-none text-neutral-300 hover:text-neutral-500 p-1 rounded-lg hover:bg-neutral-100 transition-colors"
          aria-label="Drag to reorder"
        >
          <GripVertical size={16} />
        </button>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-neutral-900">{item.label}</p>
          <div className="flex items-center gap-2 mt-1">
            <p className="truncate text-xs text-neutral-500">{item.url}</p>
            {item.children.length > 0 && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-700">
                {item.children.length} sub-items
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="rounded-lg p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition-colors"
            aria-label="Edit item"
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(item)}
            className="rounded-lg p-2 text-neutral-400 hover:bg-red-50 hover:text-red-600 transition-colors"
            aria-label="Delete item"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Children (indented, not draggable) */}
      {item.children.length > 0 && (
        <div className="ml-8 mt-2 space-y-2">
          {item.children.map((child) => (
            <div
              key={child.id}
              className="group flex items-center gap-3 rounded-xl border border-neutral-100 bg-gradient-to-br from-neutral-50 to-neutral-100 px-3 py-2.5"
            >
              <ChevronRight size={14} className="shrink-0 text-neutral-400" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-neutral-700">{child.label}</p>
                <p className="truncate text-xs text-neutral-400">{child.url}</p>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
                <button
                  type="button"
                  onClick={() => onEdit(child)}
                  className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700"
                  aria-label="Edit sub-item"
                >
                  <Pencil size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(child)}
                  className="rounded-lg p-1 text-neutral-400 hover:bg-red-50 hover:text-red-600"
                  aria-label="Delete sub-item"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Main panel ────────────────────────────────────────────────────────────────

interface Props {
  menu: MenuData
}

export function MenuEditorPanel({ menu }: Props) {
  const { data: menuDetail, isLoading } = useMenuDetail(menu.id)
  const { deleteItem, reorderItems, addItem, updateItem, assignPosition } =
    useMenuMutations()

  const [itemModal, setItemModal] = useState<{
    open: boolean
    item: MenuItemData | null
  }>({ open: false, item: null })

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const topLevelItems =
    menuDetail?.items?.filter((i) => i.parent_id === null) ?? []

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = topLevelItems.findIndex((i) => i.id === active.id)
    const newIndex = topLevelItems.findIndex((i) => i.id === over.id)
    const reordered = arrayMove(topLevelItems, oldIndex, newIndex)

    reorderItems.mutate({
      menuId: menu.id,
      orderedIds: reordered.map((i) => i.id),
    })
  }

  function handleDeleteItem(item: MenuItemData) {
    if (!window.confirm(`Delete "${item.label}"?`)) return
    deleteItem.mutate({ menuId: menu.id, itemId: item.id })
  }

  async function handleSaveItem(payload: {
    label: string
    url: string
    parent_id: number | null
  }) {
    if (itemModal.item) {
      await updateItem.mutateAsync({
        menuId: menu.id,
        itemId: itemModal.item.id,
        payload,
      })
    } else {
      await addItem.mutateAsync({ menuId: menu.id, payload })
    }
  }

  return (
    <div className="flex h-full flex-col p-6">
      {/* Enhanced header */}
      <div className="mb-6 border-b border-neutral-100 pb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center">
              <Navigation size={18} className="text-neutral-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-neutral-900">{menu.name}</h2>
              <p className="text-xs text-neutral-500">
                {topLevelItems.length} item{topLevelItems.length !== 1 ? 's' : ''} • Last updated {new Date(menu.updated_at || '').toLocaleDateString()}
              </p>
            </div>
          </div>
          <PositionBadge position={menu.position} />
        </div>

        {/* Enhanced position assignment */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-neutral-700">Position:</span>
          <div className="flex gap-2">
            {(['header', 'sidebar', 'footer', 'none'] as const).map((pos) => {
              const active = pos === 'none' ? menu.position === null : menu.position === pos
              const icons = {
                header: '🎯',
                sidebar: '📝',
                footer: '🦶',
                none: '📋'
              }
              
              return (
                <button
                  key={pos}
                  type="button"
                  onClick={() => assignPosition.mutate({ menuId: menu.id, position: pos })}
                  className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                    active
                      ? 'border-primary-500 bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:border-primary-300 hover:text-primary-600 hover:shadow-sm'
                  }`}
                >
                  <span className="mr-2">{icons[pos]}</span>
                  {pos === 'none' ? 'None' : pos.charAt(0).toUpperCase() + pos.slice(1)}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Item list */}
      <div className="flex-1 overflow-hidden">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-neutral-100" />
            ))}
          </div>
        ) : topLevelItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border-2 border-dashed border-neutral-200 bg-neutral-50 py-16 text-center">
            <div className="rounded-full bg-neutral-200 p-4 mb-4">
              <Plus size={24} className="text-neutral-400" />
            </div>
            <h3 className="text-sm font-semibold text-neutral-900 mb-1">No items yet</h3>
            <p className="text-xs text-neutral-500 mb-6 max-w-xs">
              Add your first menu item to start building the navigation structure
            </p>
            <button
              onClick={() => setItemModal({ open: true, item: null })}
              className="rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition-colors"
            >
              Add First Item
            </button>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            <div className="mb-4 flex items-center gap-2">
              <GripVertical size={14} className="text-neutral-400" />
              <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Drag to reorder • {topLevelItems.length} items
              </span>
            </div>
            
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={topLevelItems.map((i) => i.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3 flex-1 overflow-y-auto pr-2">
                  {topLevelItems.map((item) => (
                    <SortableItemRow
                      key={item.id}
                      item={item}
                      onEdit={(i) => setItemModal({ open: true, item: i })}
                      onDelete={handleDeleteItem}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        )}
      </div>

      {/* Enhanced add item button */}
      <div className="mt-6 border-t border-neutral-100 pt-4">
        <button
          type="button"
          onClick={() => setItemModal({ open: true, item: null })}
          className="w-full flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary-300 bg-gradient-to-br from-primary-50 to-primary-100 px-6 py-4 text-sm font-medium text-primary-700 hover:border-primary-400 hover:from-primary-100 hover:to-primary-200 transition-all duration-200"
        >
          <Plus size={16} />
          Add Menu Item
        </button>
      </div>

      {/* Item form modal */}
      {itemModal.open && (
        <MenuItemFormModal
          menuId={menu.id}
          item={itemModal.item}
          existingItems={menuDetail?.items?.filter((i) => i.parent_id === null) ?? []}
          onClose={() => setItemModal({ open: false, item: null })}
          onSave={handleSaveItem}
        />
      )}
    </div>
  )
}
