import { apiClient } from '@/api/client'
import type { PageData, PaginatedData } from '@/shared/types'

const BASE = '/pages'

export interface CreatePagePayload {
  title: string
  slug?: string
  content?: string
  status?: 'draft' | 'published'
  meta_title?: string
  meta_description?: string
}

export interface UpdatePagePayload extends Partial<CreatePagePayload> {}

export const pageService = {
  list: (page = 1, search = '', status = '') =>
    apiClient
      .get<{ success: boolean; data: PaginatedData<PageData> }>(BASE, {
        params: {
          page,
          search: search || undefined,
          status: status || undefined,
        },
      })
      .then((r) => r.data.data),

  get: (id: number) =>
    apiClient
      .get<{ success: boolean; data: PageData }>(`${BASE}/${id}`)
      .then((r) => r.data.data),

  create: (payload: CreatePagePayload) =>
    apiClient
      .post<{ success: boolean; data: PageData }>(BASE, payload)
      .then((r) => r.data.data),

  update: (id: number, payload: UpdatePagePayload) =>
    apiClient
      .put<{ success: boolean; data: PageData }>(`${BASE}/${id}`, payload)
      .then((r) => r.data.data),

  delete: (id: number) => apiClient.delete(`${BASE}/${id}`),

  publish: (id: number) =>
    apiClient
      .patch<{ success: boolean; data: PageData }>(`${BASE}/${id}/publish`)
      .then((r) => r.data.data),

  unpublish: (id: number) =>
    apiClient
      .patch<{ success: boolean; data: PageData }>(`${BASE}/${id}/unpublish`)
      .then((r) => r.data.data),
}
