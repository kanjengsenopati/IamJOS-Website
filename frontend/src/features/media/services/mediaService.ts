import { apiClient } from '@/api/client'
import type { PaginatedData } from '@/shared/types'

const BASE = '/media'

export interface MediaItem {
  id: number
  original_filename: string
  file_path: string
  file_url: string
  thumbnail_300: string | null
  thumbnail_800: string | null
  thumbnail_300_url: string | null
  thumbnail_800_url: string | null
  file_size: number
  mime_type: string
  uploader_id: number
  created_at: string
}

export const mediaService = {
  list: (page = 1, search = '', type = '') =>
    apiClient
      .get<{ success: boolean; data: PaginatedData<MediaItem> }>(BASE, {
        params: {
          page,
          q: search || undefined,
          type: type || undefined,
        },
      })
      .then((r) => r.data.data),

  get: (id: number) =>
    apiClient
      .get<{ success: boolean; data: MediaItem }>(`${BASE}/${id}`)
      .then((r) => r.data.data),

  upload: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)

    return apiClient
      .post<{ success: boolean; data: MediaItem }>(BASE, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      .then((r) => r.data.data)
  },

  delete: (id: number) =>
    apiClient
      .delete<{ success: boolean; message: string }>(`${BASE}/${id}`)
      .then((r) => r.data),
}
