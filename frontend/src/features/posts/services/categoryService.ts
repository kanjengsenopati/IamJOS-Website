import { apiClient } from '@/api/client'
import type { Category } from '@/shared/types'

const BASE = '/categories'

export interface CreateCategoryPayload {
  name: string
  slug?: string
  description?: string
}

export const categoryService = {
  list: () =>
    apiClient
      .get<{ success: boolean; data: Category[] }>(BASE)
      .then((r) => r.data.data),

  create: (payload: CreateCategoryPayload) =>
    apiClient
      .post<{ success: boolean; data: Category }>(BASE, payload)
      .then((r) => r.data.data),

  update: (id: number, payload: Partial<CreateCategoryPayload>) =>
    apiClient
      .put<{ success: boolean; data: Category }>(`${BASE}/${id}`, payload)
      .then((r) => r.data.data),

  delete: (id: number) => apiClient.delete(`${BASE}/${id}`),
}