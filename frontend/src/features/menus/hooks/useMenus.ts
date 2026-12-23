import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { MenuPosition } from '@/shared/types'
import { menuService } from '../services/menuService'

export function useMenuList() {
  return useQuery({
    queryKey: ['menus'],
    queryFn: menuService.list,
  })
}

export function useMenuDetail(id: number | null) {
  return useQuery({
    queryKey: ['menus', id],
    queryFn: () => menuService.get(id!),
    enabled: id !== null,
  })
}

export function useMenuMutations() {
  const qc = useQueryClient()
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['menus'] })
    qc.invalidateQueries({ queryKey: ['public-menu'] })
  }

  return {
    createMenu: useMutation({
      mutationFn: (name: string) => menuService.create(name),
      onSuccess: invalidate,
    }),
    updateMenu: useMutation({
      mutationFn: ({ id, name }: { id: number; name: string }) =>
        menuService.update(id, name),
      onSuccess: invalidate,
    }),
    deleteMenu: useMutation({
      mutationFn: (id: number) => menuService.delete(id),
      onSuccess: invalidate,
    }),
    addItem: useMutation({
      mutationFn: ({
        menuId,
        payload,
      }: {
        menuId: number
        payload: { label: string; url: string; parent_id?: number | null }
      }) => menuService.addItem(menuId, payload),
      onSuccess: invalidate,
    }),
    updateItem: useMutation({
      mutationFn: ({
        menuId,
        itemId,
        payload,
      }: {
        menuId: number
        itemId: number
        payload: { label: string; url: string; parent_id?: number | null }
      }) => menuService.updateItem(menuId, itemId, payload),
      onSuccess: invalidate,
    }),
    deleteItem: useMutation({
      mutationFn: ({
        menuId,
        itemId,
      }: {
        menuId: number
        itemId: number
      }) => menuService.deleteItem(menuId, itemId),
      onSuccess: invalidate,
    }),
    reorderItems: useMutation({
      mutationFn: ({
        menuId,
        orderedIds,
      }: {
        menuId: number
        orderedIds: number[]
      }) => menuService.reorderItems(menuId, orderedIds),
      onSuccess: invalidate,
    }),
    assignPosition: useMutation({
      mutationFn: ({
        menuId,
        position,
      }: {
        menuId: number
        position: MenuPosition | 'none'
      }) => menuService.assignPosition(menuId, position),
      onSuccess: invalidate,
    }),
  }
}
