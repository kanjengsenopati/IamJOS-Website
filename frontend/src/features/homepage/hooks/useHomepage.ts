import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { homepageService } from '../services/homepageService'
import type { HomepageConfigData } from '@/shared/types'

export function useHomepageConfig() {
  return useQuery({
    queryKey: ['homepage'],
    queryFn: homepageService.get,
    staleTime: 1000 * 60,
  })
}

export function useHomepageMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: Partial<HomepageConfigData>) =>
      homepageService.update(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['homepage'] }),
  })
}
