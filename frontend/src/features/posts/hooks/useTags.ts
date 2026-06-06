import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tagService, CreateTagPayload } from '../services/tagService'

export function useTagMutations() {
  const queryClient = useQueryClient()

  const createTag = useMutation({
    mutationFn: tagService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] })
    },
  })

  const deleteTag = useMutation({
    mutationFn: tagService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] })
    },
  })

  return {
    createTag,
    deleteTag,
  }
}