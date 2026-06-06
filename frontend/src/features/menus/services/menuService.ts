import { apiClient, publicApiClient } from '@/api/client'
import type { MenuData, MenuItemData, MenuPosition } from '@/shared/types'

const BASE = '/menus'

export const menuService = {
  list: () =>
    apiClient
      .get<{ success: boolean; data: MenuData[] }>(BASE)
      .then((r) => r.data.data),

  // Public API method to get menu by position
  getByPosition: (position: string) =>
    publicApiClient
      .get<{ success: boolean; data: MenuData | null }>(`/menus/${position}`)
      .then((r) => r.data.data),

  create: (name: string) =>
    apiClient
      .post<{ success: boolean; data: MenuData }>(BASE, { name })
      .then((r) => r.data.data),

  get: (id: number) =>
    apiClient
      .get<{ success: boolean; data: MenuData }>(`${BASE}/${id}`)
      .then((r) => r.data.data),

  update: (id: number, name: string) =>
    apiClient
      .put<{ success: boolean; data: MenuData }>(`${BASE}/${id}`, { name })
      .then((r) => r.data.data),

  delete: (id: number) => apiClient.delete(`${BASE}/${id}`),

  addItem: (
    menuId: number,
    payload: { label: string; url: string; parent_id?: number | null },
  ) =>
    apiClient
      .post<{ success: boolean; data: MenuItemData }>(
        `${BASE}/${menuId}/items`,
        payload,
      )
      .then((r) => r.data.data),

  updateItem: (
    menuId: number,
    itemId: number,
    payload: { label: string; url: string; parent_id?: number | null },
  ) =>
    apiClient
      .put<{ success: boolean; data: MenuItemData }>(
        `${BASE}/${menuId}/items/${itemId}`,
        payload,
      )
      .then((r) => r.data.data),

  deleteItem: (menuId: number, itemId: number) =>
    apiClient.delete(`${BASE}/${menuId}/items/${itemId}`),

  reorderItems: (menuId: number, orderedIds: number[]) =>
    apiClient.put(`${BASE}/${menuId}/items/reorder`, {
      ordered_ids: orderedIds,
    }),

  assignPosition: (menuId: number, position: MenuPosition | 'none') =>
    apiClient
      .put<{ success: boolean; data: MenuData }>(
        `${BASE}/${menuId}/assign-position`,
        { position: position ?? 'none' },
      )
      .then((r) => r.data.data),
}
