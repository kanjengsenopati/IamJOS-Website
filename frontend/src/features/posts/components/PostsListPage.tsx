import { useState } from 'react'
import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { Plus, Search, Eye, Pencil, Trash2, Calendar, FileText } from 'lucide-react'
import { format } from 'date-fns'
import { usePostList, usePostMutations } from '../hooks/usePosts'
import { StatusBadge } from '@/shared/components/ui/StatusBadge'
import { useDebounce } from '@/shared/hooks/useDebounce'
import type { PostType } from '@/shared/types'
import toast from 'react-hot-toast'

const postTypeTabs: Array<{ type: PostType | ''; label: string; icon: typeof FileText }> = [
  { type: '', label: 'All Posts', icon: FileText },
  { type: 'blog', label: 'Blog', icon: FileText },
  { type: 'news', label: 'News', icon: Eye },
  { type: 'event', label: 'Events', icon: Calendar },
]

export default function PostsListPage() {
  const { query, page, setPage, search, setSearch, status, setStatus, type, setType } = usePostList()
  const { deletePost, publishPost, unpublishPost } = usePostMutations()
  const [searchInput, setSearchInput] = useState('')

  const debouncedSearch = useDebounce(searchInput, 300)
  
  // Update search when debounced value changes
  if (debouncedSearch !== search) {
    setSearch(debouncedSearch)
    setPage(1)
  }

  const handleDelete = (post: any) => {
    if (!window.confirm(`Delete "${post.title}"?`)) return
    deletePost.mutate(post.id, {
      onSuccess: () => toast.success('Post deleted'),
      onError: () => toast.error('Failed to delete post'),
    })
  }

  const handleTogglePublish = (post: any) => {
    const action = post.status === 'published' ? unpublishPost : publishPost
    const message = post.status === 'published' ? 'unpublished' : 'published'
    
    action.mutate(post.id, {
      onSuccess: () => toast.success(`Post ${message}`),
      onError: () => toast.error(`Failed to ${message.replace('ed', '')} post`),
    })
  }

  const { data, isLoading } = query

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Posts</h1>
          <p className="mt-0.5 text-sm text-neutral-500">
            Manage your blog posts, news articles, and events
          </p>
        </div>
        <Link
          to="/admin/posts/new"
          className="btn-primary"
        >
          <Plus size={16} />
          New Post
        </Link>
      </div>

      {/* Tabs */}
      <div className="mb-4 flex items-center gap-1 border-b border-neutral-200">
        {postTypeTabs.map((tab) => {
          const Icon = tab.icon
          const isActive = tab.type === type
          return (
            <button
              key={tab.type || 'all'}
              onClick={() => {
                setType(tab.type)
                setPage(1)
              }}
              className={clsx(
                'flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors',
                isActive
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700',
              )}
            >
              <Icon size={16} />
              {tab.label}
              {data && (
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
                  {data.meta.total}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Filters */}
      <div className="mb-4 flex gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search posts..."
            className="input pl-9"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value)
            setPage(1)
          }}
          className="input w-auto"
        >
          <option value="">All Status</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
      </div>

      {/* Content */}
      <div className="flex-1 card p-0">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="animate-pulse flex items-center gap-4 p-4">
                <div className="h-16 w-24 bg-neutral-200 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-neutral-200 rounded w-3/4" />
                  <div className="h-3 bg-neutral-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : !data?.data.length ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <FileText size={48} strokeWidth={1} className="text-neutral-200 mb-3" />
            <p className="text-sm font-medium text-neutral-500">
              {search || status ? 'No posts found' : 'No posts yet'}
            </p>
            <p className="mt-1 text-xs text-neutral-400">
              {search || status ? 'Try adjusting your filters' : 'Create your first post to get started'}
            </p>
          </div>
        ) : (
          <>
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-neutral-50 border-b border-neutral-200">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Post
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Author
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="text-right px-6 py-3 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {data.data.map((post) => (
                    <tr key={post.id} className="hover:bg-neutral-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {post.featured_image && (
                            <img
                              src={post.featured_image.thumbnail_300 || post.featured_image.file_url}
                              alt=""
                              className="h-12 w-16 object-cover rounded-lg bg-neutral-100"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium text-neutral-900 truncate">
                                {post.title}
                              </p>
                              <span className="inline-flex items-center rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600 capitalize">
                                {post.type}
                              </span>
                            </div>
                            <p className="text-xs text-neutral-500 mt-0.5">
                              /{post.slug}
                            </p>
                            {post.excerpt && (
                              <p className="text-xs text-neutral-400 mt-1 line-clamp-1">
                                {post.excerpt}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-neutral-900">{post.author.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={post.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-neutral-900">
                          {post.published_at ? format(new Date(post.published_at), 'MMM d, yyyy') : '—'}
                        </div>
                        <div className="text-xs text-neutral-500">
                          Updated {format(new Date(post.updated_at), 'MMM d')}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/posts/${post.id}/edit`}
                            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100"
                            title="Edit"
                          >
                            <Pencil size={14} />
                          </Link>
                          <button
                            onClick={() => handleTogglePublish(post)}
                            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100"
                            title={post.status === 'published' ? 'Unpublish' : 'Publish'}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(post)}
                            className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Pagination */}
            {data.meta.last_page > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-neutral-200">
                <div className="flex items-center gap-2 text-sm text-neutral-500">
                  Showing {data.meta.from} to {data.meta.to} of {data.meta.total} entries
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                    className="px-3 py-1.5 text-sm rounded-lg border border-neutral-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-50"
                  >
                    Previous
                  </button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, data.meta.last_page) }, (_, i) => {
                      const pageNum = i + 1
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={clsx(
                            'px-3 py-1.5 text-sm rounded-lg',
                            page === pageNum
                              ? 'bg-primary-600 text-white'
                              : 'border border-neutral-300 hover:bg-neutral-50'
                          )}
                        >
                          {pageNum}
                        </button>
                      )
                    })}
                  </div>
                  <button
                    onClick={() => setPage(page + 1)}
                    disabled={page === data.meta.last_page}
                    className="px-3 py-1.5 text-sm rounded-lg border border-neutral-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
