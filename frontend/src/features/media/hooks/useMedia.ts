import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { mediaService, type MediaItem } from '../services/mediaService'
import toast from 'react-hot-toast'

export function useMediaQuery(page = 1, search = '', type = '') {
  return useQuery({
    queryKey: ['media', page, search, type],
    queryFn: () => mediaService.list(page, search, type),
  })
}

export function useMediaMutations() {
  const queryClient = useQueryClient()

  const uploadMedia = useMutation({
    mutationFn: (file: File) => mediaService.upload(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media'] })
      toast.success('Media uploaded successfully')
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message ?? 'Failed to upload media')
    },
  })

  const deleteMedia = useMutation({
    mutationFn: (id: number) => mediaService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media'] })
      toast.success('Media deleted successfully')
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message ?? 'Failed to delete media')
    },
  })

  return {
    uploadMedia,
    deleteMedia,
  }
}
