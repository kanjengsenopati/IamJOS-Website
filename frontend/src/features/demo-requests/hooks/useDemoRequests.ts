import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { demoRequestService } from '../services/demoRequestService'
import type { DemoRequestStatus } from '@/shared/types'

export function useDemoRequestList(params: { page: number; status: string; search: string }) {
  return useQuery({
    queryKey: ['demo-requests', params.page, params.status, params.search],
    queryFn: () => demoRequestService.list(params),
  })
}

export function useDemoRequestMutations() {
  const qc = useQueryClient()
  const invalidate = () => qc.invalidateQueries({ queryKey: ['demo-requests'] })

  return {
    updateDemoRequest: useMutation({
      mutationFn: ({
        id,
        payload,
      }: {
        id: number
        payload: { status?: DemoRequestStatus; admin_notes?: string | null }
      }) => demoRequestService.update(id, payload),
      onSuccess: invalidate,
    }),
    deleteDemoRequest: useMutation({
      mutationFn: (id: number) => demoRequestService.delete(id),
      onSuccess: invalidate,
    }),
  }
}
