import { apiClient } from '@/api/client'
import type { User, UserRole, PaginatedData } from '@/shared/types'

const BASE = '/users'

export interface CreateUserPayload {
  name: string
  email: string
  password: string
  password_confirmation: string
  role: UserRole
}

export interface UpdateUserPayload {
  name?: string
  email?: string
  password?: string
  password_confirmation?: string
  is_active?: boolean
}

export const userService = {
  list: (page = 1, search = '') =>
    apiClient
      .get<{ success: boolean; data: PaginatedData<User> }>(BASE, {
        params: { page, search: search || undefined },
      })
      .then((r) => r.data.data),

  create: (payload: CreateUserPayload) =>
    apiClient
      .post<{ success: boolean; data: User }>(BASE, payload)
      .then((r) => r.data.data),

  update: (id: number, payload: UpdateUserPayload) =>
    apiClient
      .put<{ success: boolean; data: User }>(`${BASE}/${id}`, payload)
      .then((r) => r.data.data),

  deactivate: (id: number) => apiClient.delete(`${BASE}/${id}`),

  assignRole: (id: number, role: UserRole) =>
    apiClient
      .patch<{ success: boolean; data: User }>(`${BASE}/${id}/role`, { role })
      .then((r) => r.data.data),
}
