import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import {
  pageService,
  type CreatePagePayload,
  type UpdatePagePayload,
} from '../services/pageService'

export function usePageList(initialSearch = '', initialStatus = '') {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState(initialSearch)
  const [status, setStatus] = useState(initialStatus)

  const query = useQuery({
    queryKey: ['pages', page, search, status],
    queryFn: () => pageService.list(page, search, status),
  })

  return { query, page, setPage, search, setSearch, status, setStatus }
}

export function usePageMutations() {
  const qc = useQueryClient()
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['pages'] })
    qc.invalidateQueries({ queryKey: ['public-page'] })
  }

  return {
    createPage: useMutation({
      mutationFn: (p: CreatePagePayload) => pageService.create(p),
      onSuccess: invalidate,
    }),
    updatePage: useMutation({
      mutationFn: ({
        id,
        payload,
      }: {
        id: number
        payload: UpdatePagePayload
      }) => pageService.update(id, payload),
      onSuccess: invalidate,
    }),
    deletePage: useMutation({
      mutationFn: (id: number) => pageService.delete(id),
      onSuccess: invalidate,
    }),
    publishPage: useMutation({
      mutationFn: (id: number) => pageService.publish(id),
      onSuccess: invalidate,
    }),
    unpublishPage: useMutation({
      mutationFn: (id: number) => pageService.unpublish(id),
      onSuccess: invalidate,
    }),
  }
}
