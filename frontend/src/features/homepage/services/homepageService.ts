import { apiClient, publicApiClient } from '@/api/client'
import type { HomepageConfigData } from '@/shared/types'

const BASE = '/homepage'

export const homepageService = {
  get: () =>
    publicApiClient
      .get<{ success: boolean; data: HomepageConfigData }>(BASE)
      .then((r) => r.data.data),

  update: (payload: Partial<HomepageConfigData>) =>
    apiClient
      .put<{ success: boolean; data: HomepageConfigData; message: string }>(
        BASE,
        payload,
      )
      .then((r) => r.data.data),
}
