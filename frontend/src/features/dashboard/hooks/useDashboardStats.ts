import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'

export interface DashboardStats {
  published_pages: number
  draft_pages: number
  published_posts: { blog: number; news: number; event: number }
  total_posts: number
  draft_posts: number
  total_media: number
  total_users: number
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => {
      const res = await apiClient.get<{ success: boolean; data: DashboardStats }>(ENDPOINTS.DASHBOARD_STATS)
      return res.data.data
    },
    staleTime: 1000 * 60, // 1 minute
  })
}
