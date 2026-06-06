import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Save, Eye, Calendar, MapPin } from 'lucide-react'
import { postService } from '../services/postService'
import { usePostMutations, useCategories, useTags, useCategoryMutations, useTagMutations } from '../hooks/usePosts'
import { RichTextEditor } from '@/shared/components/ui/RichTextEditor'
import { SlugInput } from '@/shared/components/ui/SlugInput'
import { SEOFields } from '@/shared/components/ui/SEOFields'
import { MediaPicker } from '@/shared/components/ui/MediaPicker'
import { PostTypeSelector } from '@/shared/components/ui/PostTypeSelector'
import { MultiSelect } from '@/shared/components/ui/MultiSelect'
import { StatusBadge } from '@/shared/components/ui/StatusBadge'
import type { PostType, CreatePostPayload, CategoryData, TagData } from '@/shared/types'
import toast from 'react-hot-toast'

interface PostFormData {
  title: string
  slug: string
  type: PostType
  content: string
  excerpt: string
  status: 'draft' | 'published'
  featured_image_id: number | null
  categories: CategoryData[]
  tags: TagData[]
  event_start_date: string
  event_end_date: string
  event_location: string
  meta_title: string
  meta_description: string
}

export default function PostEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isEditing = !!id
  const typeFromQuery = searchParams.get('type') as PostType || 'blog'

  const [formData, setFormData] = useState<PostFormData>({
    title: '',
    slug: '',
    type: typeFromQuery,
    content: '',
    excerpt: '',
    status: 'draft',
    featured_image_id: null,
    categories: [],
    tags: [],
    event_start_date: '',
    event_end_date: '',
    event_location: '',
    meta_title: '',
    meta_description: '',
  })
  
  const [isSaving, setIsSaving] = useState(false)

  // Fetch existing post if editing
  const { data: post, isLoading: isLoadingPost } = useQuery({
    queryKey: ['post', id],
    queryFn: () => postService.get(Number(id)),
    enabled: isEditing,
  })

  // Fetch categories and tags
  const { data: categories = [] } = useCategories()
  const { data: tags = [] } = useTags()

  const { createPost, updatePost } = usePostMutations()
  const { createCategory } = useCategoryMutations()
  const { createTag } = useTagMutations()
  // Load post data when editing
  useEffect(() => {
    if (post) {
      setFormData({
        title: post.title,
        slug: post.slug,
        type: post.type,
        content: post.content || '',
        excerpt: post.excerpt || '',
        status: post.status,
        featured_image_id: post.featured_image?.id || null,
        categories: post.categories || [],
        tags: post.tags || [],
        event_start_date: post.event_start_date || '',
        event_end_date: post.event_end_date || '',
        event_location: post.event_location || '',
        meta_title: post.meta_title || '',
        meta_description: post.meta_description || '',
      })
    }
  }, [post])

  const updateField = <K extends keyof PostFormData>(field: K, value: PostFormData[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = async (newStatus?: 'draft' | 'published') => {
    if (!formData.title.trim()) {
      toast.error('Title is required')
      return
    }

    setIsSaving(true)
    try {
      const payload: CreatePostPayload = {
        title: formData.title,
        slug: formData.slug,
        type: formData.type,
        content: formData.content || undefined,
        excerpt: formData.excerpt || undefined,
        status: newStatus || formData.status,
        featured_image_id: formData.featured_image_id,
        category_ids: formData.categories.map(c => c.id),
        tag_ids: formData.tags.map(t => t.id),
        event_start_date: formData.event_start_date || null,
        event_end_date: formData.event_end_date || null,
        event_location: formData.event_location || null,
        meta_title: formData.meta_title || undefined,
        meta_description: formData.meta_description || undefined,
      }

      if (isEditing) {
        await updatePost.mutateAsync({
          id: Number(id),
          payload,
        })
      } else {
        await createPost.mutateAsync(payload)
      }

      const action = newStatus === 'published' ? 'published' : 'saved'
      toast.success(`Post ${action} successfully`)
      
      if (!isEditing) {
        navigate('/admin/posts')
      }
    } catch (error) {
      toast.error('Failed to save post')
    } finally {
      setIsSaving(false)
    }
  }
  const handleCreateCategory = async (name: string) => {
    const newCategory = await createCategory.mutateAsync(name)
    setFormData(prev => ({
      ...prev,
      categories: [...prev.categories, newCategory]
    }))
  }

  const handleCreateTag = async (name: string) => {
    const newTag = await createTag.mutateAsync(name)
    setFormData(prev => ({
      ...prev,
      tags: [...prev.tags, newTag]
    }))
  }

  if (isEditing && isLoadingPost) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/posts')}
            className="p-2 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">
              {isEditing ? 'Edit Post' : 'New Post'}
            </h1>
            {isEditing && post && (
              <div className="flex items-center gap-2 mt-1">
                <StatusBadge status={post.status} />
                <span className="text-sm text-neutral-500">
                  Last updated {new Date(post.updated_at).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleSave('draft')}
            disabled={isSaving}
            className="btn-secondary"
          >
            <Save size={16} />
            Save Draft
          </button>
          <button
            onClick={() => handleSave('published')}
            disabled={isSaving || !formData.title.trim()}
            className="btn-primary"
          >
            <Eye size={16} />
            {formData.status === 'published' ? 'Update' : 'Publish'}
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="card">
            <div className="space-y-4">
              <div>
                <label className="label">Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="Enter post title..."
                  className="input"
                  autoFocus
                />
              </div>

              <SlugInput
                value={formData.slug}
                onChange={(slug) => updateField('slug', slug)}
                sourceText={formData.title}
                placeholder="post-slug"
              />

              <div>
                <label className="label">Excerpt</label>
                <textarea
                  value={formData.excerpt}
                  onChange={(e) => updateField('excerpt', e.target.value)}
                  placeholder="Brief description of the post..."
                  rows={3}
                  className="input"
                />
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="card">
            <div>
              <label className="label">Content</label>
              <RichTextEditor
                value={formData.content}
                onChange={(content) => updateField('content', content)}
                placeholder="Write your post content..."
              />
            </div>
          </div>

          {/* Event Fields (only for events) */}
          {formData.type === 'event' && (
            <div className="card">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
                <Calendar size={20} />
                Event Details
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Start Date</label>
                    <input
                      type="datetime-local"
                      value={formData.event_start_date}
                      onChange={(e) => updateField('event_start_date', e.target.value)}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">End Date</label>
                    <input
                      type="datetime-local"
                      value={formData.event_end_date}
                      onChange={(e) => updateField('event_end_date', e.target.value)}
                      className="input"
                    />
                  </div>
                </div>
                <div>
                  <label className="label flex items-center gap-2">
                    <MapPin size={16} />
                    Location
                  </label>
                  <input
                    type="text"
                    value={formData.event_location}
                    onChange={(e) => updateField('event_location', e.target.value)}
                    placeholder="Event location..."
                    className="input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* SEO */}
          <div className="card">
            <SEOFields
              metaTitle={formData.meta_title}
              metaDescription={formData.meta_description}
              onMetaTitleChange={(value) => updateField('meta_title', value)}
              onMetaDescriptionChange={(value) => updateField('meta_description', value)}
              sourceTitle={formData.title}
              sourceContent={formData.excerpt}
            />
          </div>
        </div>
        {/* Sidebar */}
        <div className="space-y-6">
          {/* Post Type */}
          <div className="card">
            <PostTypeSelector
              value={formData.type}
              onChange={(type) => updateField('type', type)}
              disabled={isEditing}
            />
          </div>

          {/* Status */}
          <div className="card">
            <div className="space-y-2">
              <label className="label">Status</label>
              <select
                value={formData.status}
                onChange={(e) => updateField('status', e.target.value as 'draft' | 'published')}
                className="input"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          {/* Featured Image */}
          <div className="card">
            <div className="space-y-2">
              <label className="label">Featured Image</label>
              <MediaPicker
                selectedId={formData.featured_image_id}
                onSelect={(media) => updateField('featured_image_id', media?.id || null)}
                accept="image/*"
                placeholder="Select featured image"
              />
            </div>
          </div>

          {/* Categories */}
          <div className="card">
            <MultiSelect
              label="Categories"
              placeholder="Select categories"
              options={categories}
              selected={formData.categories}
              onChange={(categories) => updateField('categories', categories)}
              onCreate={handleCreateCategory}
            />
          </div>

          {/* Tags */}
          <div className="card">
            <MultiSelect
              label="Tags"
              placeholder="Select tags"
              options={tags}
              selected={formData.tags}
              onChange={(tags) => updateField('tags', tags)}
              onCreate={handleCreateTag}
            />
          </div>
        </div>
      </div>
    </div>
  )
}