import { apiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import type { ContentStatus, FaqItem } from '@/shared/types'

export interface FaqPayload {
  question: string
  question_en?: string | null
  answer: string
  answer_en?: string | null
  order_index?: number
  status?: ContentStatus
}

interface LaravelPaginator<T> {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export const faqService = {
  list: () =>
    apiClient
      .get<{ success: boolean; data: LaravelPaginator<FaqItem> }>(ENDPOINTS.FAQS, {
        params: { per_page: 100 },
      })
      .then((r) => r.data.data.data ?? []),

  create: (payload: FaqPayload) =>
    apiClient
      .post<{ success: boolean; data: FaqItem }>(ENDPOINTS.FAQS, payload)
      .then((r) => r.data.data),

  update: (id: number, payload: Partial<FaqPayload>) =>
    apiClient
      .put<{ success: boolean; data: FaqItem }>(ENDPOINTS.FAQ(id), payload)
      .then((r) => r.data.data),

  delete: (id: number) =>
    apiClient
      .delete<{ success: boolean; message: string }>(ENDPOINTS.FAQ(id))
      .then((r) => r.data),

  reorder: (faqs: { id: number; order_index: number }[]) =>
    apiClient
      .put<{ success: boolean; message: string }>(ENDPOINTS.FAQS_REORDER, { faqs })
      .then((r) => r.data),
}
