import { apiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import type { DemoRequestItem, DemoRequestStatus, PaginatedMeta } from '@/shared/types'

export interface DemoRequestListData {
  data: DemoRequestItem[]
  counts: {
    all: number
    new: number
    contacted: number
    scheduled: number
    archived: number
  }
  meta: PaginatedMeta
}

export const demoRequestService = {
  list: (params: { page?: number; status?: string; search?: string }) =>
    apiClient
      .get<{ success: boolean; data: DemoRequestListData }>(ENDPOINTS.DEMO_REQUESTS, { params })
      .then((r) => r.data.data),

  update: (id: number, payload: { status?: DemoRequestStatus; admin_notes?: string | null }) =>
    apiClient
      .patch<{ success: boolean; data: DemoRequestItem }>(ENDPOINTS.DEMO_REQUEST(id), payload)
      .then((r) => r.data.data),

  delete: (id: number) =>
    apiClient
      .delete<{ success: boolean; message: string }>(ENDPOINTS.DEMO_REQUEST(id))
      .then((r) => r.data),
}
