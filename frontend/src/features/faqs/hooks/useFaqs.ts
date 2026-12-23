import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { faqService, type FaqPayload } from '../services/faqService'

export function useFaqList() {
  return useQuery({
    queryKey: ['faqs'],
    queryFn: faqService.list,
  })
}

export function useFaqMutations() {
  const qc = useQueryClient()
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['faqs'] })
    qc.invalidateQueries({ queryKey: ['public-faqs'] })
  }

  return {
    createFaq: useMutation({
      mutationFn: (payload: FaqPayload) => faqService.create(payload),
      onSuccess: invalidate,
    }),
    updateFaq: useMutation({
      mutationFn: ({ id, payload }: { id: number; payload: Partial<FaqPayload> }) =>
        faqService.update(id, payload),
      onSuccess: invalidate,
    }),
    deleteFaq: useMutation({
      mutationFn: (id: number) => faqService.delete(id),
      onSuccess: invalidate,
    }),
    reorderFaqs: useMutation({
      mutationFn: (faqs: { id: number; order_index: number }[]) => faqService.reorder(faqs),
      onSuccess: invalidate,
    }),
  }
}
