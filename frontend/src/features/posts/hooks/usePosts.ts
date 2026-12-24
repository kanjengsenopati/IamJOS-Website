import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { postService, type CreatePostPayload, type UpdatePostPayload } from '../services/postService'
import { categoryService } from '../services/categoryService'
import { tagService } from '../services/tagService'
import type { PostType } from '@/shared/types'

export function usePostList(initialType: PostType | '' = '') {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [type, setType] = useState<PostType | ''>(initialType)

  const query = useQuery({
    queryKey: ['posts', page, search, status, type],
    queryFn: () => postService.list(page, search, type || undefined, status),
  })

  return { query, page, setPage, search, setSearch, status, setStatus, type, setType }
}

export function usePostMutations() {
  const qc = useQueryClient()
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['posts'] })
    qc.invalidateQueries({ queryKey: ['public-home-posts'] })
    qc.invalidateQueries({ queryKey: ['public-posts'] })
    qc.invalidateQueries({ queryKey: ['public-post'] })
    qc.invalidateQueries({ queryKey: ['public-category-posts'] })
    qc.invalidateQueries({ queryKey: ['public-tag-posts'] })
  }

  return {
    createPost: useMutation({
      mutationFn: (p: CreatePostPayload) => postService.create(p),
      onSuccess: invalidate,
    }),
    updatePost: useMutation({
      mutationFn: ({ id, payload }: { id: number; payload: UpdatePostPayload }) =>
        postService.update(id, payload),
      onSuccess: invalidate,
    }),
    deletePost: useMutation({
      mutationFn: (id: number) => postService.delete(id),
      onSuccess: invalidate,
    }),
    publishPost: useMutation({
      mutationFn: (id: number) => postService.publish(id),
      onSuccess: invalidate,
    }),
    unpublishPost: useMutation({
      mutationFn: (id: number) => postService.unpublish(id),
      onSuccess: invalidate,
    }),
  }
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.list,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export function useTags() {
  return useQuery({
    queryKey: ['tags'],
    queryFn: tagService.list,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

export function useCategoryMutations() {
  const qc = useQueryClient()
  return {
    createCategory: useMutation({
      mutationFn: (name: string) => categoryService.create({ name }),
      onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
    }),
    deleteCategory: useMutation({
      mutationFn: (id: number) => categoryService.delete(id),
      onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
    }),
  }
}

export function useTagMutations() {
  const qc = useQueryClient()
  return {
    createTag: useMutation({
      mutationFn: (name: string) => tagService.create({ name }),
      onSuccess: () => qc.invalidateQueries({ queryKey: ['tags'] }),
    }),
    deleteTag: useMutation({
      mutationFn: (id: number) => tagService.delete(id),
      onSuccess: () => qc.invalidateQueries({ queryKey: ['tags'] }),
    }),
  }
}