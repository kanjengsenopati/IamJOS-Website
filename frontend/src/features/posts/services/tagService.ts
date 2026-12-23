import { apiClient } from '@/api/client'
import type { Tag } from '@/shared/types'

const BASE = '/tags'

export interface CreateTagPayload {
  name: string
  slug?: string
  description?: string
}

export const tagService = {
  list: () =>
    apiClient
      .get<{ success: boolean; data: Tag[] }>(BASE)
      .then((r) => r.data.data),

  create: (payload: CreateTagPayload) =>
    apiClient
      .post<{ success: boolean; data: Tag }>(BASE, payload)
      .then((r) => r.data.data),

  update: (id: number, payload: Partial<CreateTagPayload>) =>
    apiClient
      .put<{ success: boolean; data: Tag }>(`${BASE}/${id}`, payload)
      .then((r) => r.data.data),

  delete: (id: number) => apiClient.delete(`${BASE}/${id}`),
}