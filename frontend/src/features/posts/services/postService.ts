import { apiClient } from '@/api/client'
import type { PostData, PostType, PaginatedData } from '@/shared/types'

const BASE = '/posts'

export interface CreatePostPayload {
  type: PostType
  title: string
  slug?: string
  content?: string
  status?: 'draft' | 'published'
  meta_title?: string
  meta_description?: string
  featured_image_id?: number | null
  category_ids?: number[]
  tag_ids?: number[]
  // Event-specific fields
  event_start_date?: string | null
  event_end_date?: string | null
  event_location?: string | null
}

export interface UpdatePostPayload extends Partial<CreatePostPayload> {}

export const postService = {
  list: (page = 1, search = '', type?: PostType, status = '') =>
    apiClient
      .get<{ success: boolean; data: PaginatedData<PostData> }>(BASE, {
        params: {
          page,
          search: search || undefined,
          type: type || undefined,
          status: status || undefined,
        },
      })
      .then((r) => r.data.data),

  get: (id: number) =>
    apiClient
      .get<{ success: boolean; data: PostData }>(`${BASE}/${id}`)
      .then((r) => r.data.data),

  create: (payload: CreatePostPayload) =>
    apiClient
      .post<{ success: boolean; data: PostData }>(BASE, payload)
      .then((r) => r.data.data),

  update: (id: number, payload: UpdatePostPayload) =>
    apiClient
      .put<{ success: boolean; data: PostData }>(`${BASE}/${id}`, payload)
      .then((r) => r.data.data),

  delete: (id: number) => apiClient.delete(`${BASE}/${id}`),

  publish: (id: number) =>
    apiClient
      .patch<{ success: boolean; data: PostData }>(`${BASE}/${id}/publish`)
      .then((r) => r.data.data),

  unpublish: (id: number) =>
    apiClient
      .patch<{ success: boolean; data: PostData }>(`${BASE}/${id}/unpublish`)
      .then((r) => r.data.data),
}