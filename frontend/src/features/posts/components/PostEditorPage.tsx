import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Save, Eye, Calendar, MapPin } from 'lucide-react'
import { postService, type CreatePostPayload } from '../services/postService'
import { usePostMutations, useCategories, useTags, useCategoryMutations, useTagMutations } from '../hooks/usePosts'
import { RichTextEditor } from '@/shared/components/ui/RichTextEditor'
import { SlugInput } from '@/shared/components/ui/SlugInput'
import { SEOFields } from '@/shared/components/ui/SEOFields'
import { MediaPicker } from '@/shared/components/ui/MediaPicker'
import { PostTypeSelector } from '@/shared/components/ui/PostTypeSelector'
import { MultiSelect } from '@/shared/components/ui/MultiSelect'
import { StatusBadge } from '@/shared/components/ui/StatusBadge'
import type { PostData, PostType, Category, Tag } from '@/shared/types'
import toast from 'react-hot-toast'

interface PostFormData {
  title: string
  slug: string
  type: PostType
  content: string
  excerpt: string
  status: 'draft' | 'published'
  featured_image_id: number | null
  featured_image: PostData['featured_image'] | null
  categories: Category[]
  tags: Tag[]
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
    featured_image: null,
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
        featured_image: post.featured_image || null,
        categories: post.categories || [],
        tags: post.tags || [],
        event_start_date: post.event_start_date ? post.event_start_date.slice(0, 16) : '',
        event_end_date: post.event_end_date ? post.event_end_date.slice(0, 16) : '',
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
      toast.error('Judul wajib diisi')
      return
    }

    setIsSaving(true)
    try {
      const payload: CreatePostPayload = {
        title: formData.title,
        slug: formData.slug,
        type: formData.type,
        content: formData.content || undefined,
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

      const action = newStatus === 'published' ? 'dipublikasikan' : 'disimpan'
      toast.success(`Konten berhasil ${action}`)
      
      if (!isEditing) {
        navigate('/admin/posts')
      }
    } catch (error) {
      toast.error('Gagal menyimpan konten')
    } finally {
      setIsSaving(false)
    }
  }
  const handleCreateCategory = async (name: string) => {
    const newCategory = await createCategory.mutateAsync(name)
    return newCategory
  }

  const handleCreateTag = async (name: string) => {
    const newTag = await createTag.mutateAsync(name)
    return newTag
  }

  if (isEditing && isLoadingPost) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-1 sm:px-2 pb-10">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/admin/posts')}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-slate-600 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:text-slate-900 transition-colors"
            title="Kembali ke daftar konten"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="min-w-0">
            <h1 className="text-[22px] font-bold tracking-[-0.03em] text-slate-900 truncate">
              {isEditing ? 'Edit Konten' : 'Buat Konten Baru'}
            </h1>
            {isEditing && post && (
              <div className="mt-1 flex items-center gap-2">
                <StatusBadge status={post.status} />
                <span className="text-xs font-medium tracking-[-0.015em] text-slate-600">
                  Diperbarui {new Date(post.updated_at).toLocaleDateString('id-ID')}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleSave('draft')}
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold tracking-[-0.015em] text-slate-700 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            <Save size={16} />
            Simpan Draf
          </button>
          <button
            type="button"
            onClick={() => handleSave('published')}
            disabled={isSaving || !formData.title.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold tracking-[-0.015em] text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Eye size={16} />
            {formData.status === 'published' ? 'Perbarui' : 'Publikasikan'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="card">
            <div className="space-y-5">
              <div>
                <label className="label">Judul *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="Masukkan judul konten..."
                  className="input"
                  autoFocus
                />
              </div>

              <SlugInput
                value={formData.slug}
                onChange={(slug) => updateField('slug', slug)}
                title={formData.title}
              />

              <div>
                <label className="label">Ringkasan</label>
                <textarea
                  value={formData.excerpt}
                  onChange={(e) => updateField('excerpt', e.target.value)}
                  placeholder="Ringkasan singkat isi konten..."
                  rows={3}
                  className="input resize-none"
                />
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="card space-y-2.5">
            <label className="label">Konten</label>
            <RichTextEditor
              value={formData.content}
              onChange={(content) => updateField('content', content)}
              placeholder="Tulis isi konten di sini..."
            />
          </div>

          {/* Event Fields (only for events) */}
          {formData.type === 'event' && (
            <div className="card space-y-5">
              <h3 className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800 flex items-center gap-2">
                <Calendar size={18} className="text-slate-500" />
                Detail Agenda
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Tanggal Mulai</label>
                    <input
                      type="datetime-local"
                      value={formData.event_start_date}
                      onChange={(e) => updateField('event_start_date', e.target.value)}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">Tanggal Selesai</label>
                    <input
                      type="datetime-local"
                      value={formData.event_end_date}
                      onChange={(e) => updateField('event_end_date', e.target.value)}
                      className="input"
                    />
                  </div>
                </div>
                <div>
                  <label className="label flex items-center gap-1.5">
                    <MapPin size={14} className="text-slate-500" />
                    Lokasi
                  </label>
                  <input
                    type="text"
                    value={formData.event_location}
                    onChange={(e) => updateField('event_location', e.target.value)}
                    placeholder="Masukkan lokasi acara..."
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
                <option value="draft">Draf</option>
                <option value="published">Dipublikasikan</option>
              </select>
            </div>
          </div>

          {/* Featured Image */}
          <div className="card">
            <MediaPicker
              label="Gambar Unggulan"
              value={formData.featured_image}
              onChange={(media) => {
                setFormData((prev) => ({
                  ...prev,
                  featured_image: media || null,
                  featured_image_id: media?.id || null,
                }))
              }}
              accept="image/*"
            />
          </div>

          {/* Categories */}
          <div className="card">
            <MultiSelect
              label="Kategori"
              placeholder="Pilih kategori..."
              options={categories}
              value={formData.categories}
              onChange={(selected) => updateField('categories', selected as Category[])}
              allowCreate
              onCreateNew={handleCreateCategory}
            />
          </div>

          {/* Tags */}
          <div className="card">
            <MultiSelect
              label="Tag"
              placeholder="Pilih tag..."
              options={tags}
              value={formData.tags}
              onChange={(selected) => updateField('tags', selected as Tag[])}
              allowCreate
              onCreateNew={handleCreateTag}
            />
          </div>
        </div>
      </div>
    </div>
  )
}