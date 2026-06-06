import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { ArrowLeft, Save, Globe, Trash2, Loader2, Type, Blocks } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { pageService } from '../services/pageService'
import { usePageMutations } from '../hooks/usePages'
import { RichTextEditor } from '@/shared/components/ui/RichTextEditor'
import { SlugInput } from '@/shared/components/ui/SlugInput'
import { SEOFields } from '@/shared/components/ui/SEOFields'
import { StatusBadge } from '@/shared/components/ui/StatusBadge'
import { PageBuilder } from '@/features/page-builder'
import type { PageBuilderLayout } from '@/features/page-builder/types'

interface FormFields {
  title: string
  slug: string
}

type EditorMode = 'rich-text' | 'page-builder'

export default function PageEditorPage() {
  const { id } = useParams<{ id: string }>()
  const isEditMode = Boolean(id)
  const pageId = id ? parseInt(id, 10) : null
  const navigate = useNavigate()

  // RHF for title + slug (TipTap manages its own state)
  const { register, watch, setValue, handleSubmit } = useForm<FormFields>({
    defaultValues: { title: '', slug: '' },
  })

  // Local state for fields that don't integrate well with RHF
  const [content, setContent] = useState('')
  const [builderLayout, setBuilderLayout] = useState<PageBuilderLayout | null>(null)
  const [editorMode, setEditorMode] = useState<EditorMode>('rich-text')
  const [metaTitle, setMetaTitle] = useState('')
  const [metaDescription, setMetaDescription] = useState('')
  const [currentStatus, setCurrentStatus] = useState<'draft' | 'published'>('draft')

  const watchedTitle = watch('title')
  const watchedSlug = watch('slug')

  const { createPage, updatePage, deletePage, publishPage, unpublishPage } =
    usePageMutations()

  // ── Fetch page data in edit mode ─────────────────────────────────────────

  const { data: pageData, isLoading: isPageLoading } = useQuery({
    queryKey: ['page', pageId],
    queryFn: () => pageService.get(pageId!),
    enabled: isEditMode && pageId !== null,
  })

  // Populate form when data loads
  useEffect(() => {
    if (!pageData) return
    setValue('title', pageData.title)
    setValue('slug', pageData.slug)
    setContent(pageData.content ?? '')
    setBuilderLayout(pageData.builder_layout || null)
    setMetaTitle(pageData.meta_title ?? '')
    setMetaDescription(pageData.meta_description ?? '')
    setCurrentStatus(pageData.status)
    
    // Auto-select editor mode based on existing content
    if (pageData.builder_layout && pageData.builder_layout.blocks?.length > 0) {
      setEditorMode('page-builder')
    } else {
      setEditorMode('rich-text')
    }
  }, [pageData, setValue])

  // ── Save helpers ─────────────────────────────────────────────────────────

  async function saveDraft(data: FormFields) {
    try {
      const payload = {
        title: data.title,
        slug: data.slug || undefined,
        content: editorMode === 'rich-text' ? content : null,
        builder_layout: editorMode === 'page-builder' ? builderLayout : null,
        status: 'draft' as const,
        meta_title: metaTitle || undefined,
        meta_description: metaDescription || undefined,
      }

      if (isEditMode && pageId) {
        await updatePage.mutateAsync({ id: pageId, payload })
        toast.success('Draft saved')
      } else {
        const created = await createPage.mutateAsync(payload)
        toast.success('Page created')
        navigate(`/admin/pages/${created.id}/edit`, { replace: true })
      }
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? 'Failed to save page'
      toast.error(message)
    }
  }

  async function handlePublish(data: FormFields) {
    try {
      // First save any pending changes
      const payload = {
        title: data.title,
        slug: data.slug || undefined,
        content: editorMode === 'rich-text' ? content : null,
        builder_layout: editorMode === 'page-builder' ? builderLayout : null,
        meta_title: metaTitle || undefined,
        meta_description: metaDescription || undefined,
      }

      if (isEditMode && pageId) {
        await updatePage.mutateAsync({ id: pageId, payload })
        await publishPage.mutateAsync(pageId)
        setCurrentStatus('published')
        toast.success('Page published')
      } else {
        const created = await createPage.mutateAsync({ ...payload, status: 'draft' })
        await publishPage.mutateAsync(created.id)
        setCurrentStatus('published')
        toast.success('Page published')
        navigate(`/admin/pages/${created.id}/edit`, { replace: true })
      }
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? 'Failed to publish page'
      toast.error(message)
    }
  }

  async function handleUnpublish() {
    if (!pageId) return
    try {
      await unpublishPage.mutateAsync(pageId)
      setCurrentStatus('draft')
      toast.success('Page reverted to draft')
    } catch {
      toast.error('Failed to unpublish page')
    }
  }

  async function handleDelete() {
    if (!pageId) return
    if (!window.confirm(`Delete this page? This cannot be undone.`)) return
    try {
      await deletePage.mutateAsync(pageId)
      toast.success('Page deleted')
      navigate('/admin/pages')
    } catch {
      toast.error('Failed to delete page')
    }
  }

  const isSaving =
    createPage.isPending || updatePage.isPending || publishPage.isPending

  // ── Loading state ────────────────────────────────────────────────────────

  if (isEditMode && isPageLoading) {
    return (
      <div className="flex min-h-full items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary-500" />
      </div>
    )
  }

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="min-h-full bg-neutral-50">
      <form onSubmit={handleSubmit(saveDraft)}>
        {/* Header */}
        <div className="border-b border-neutral-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/admin/pages')}
              className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 transition-colors"
              aria-label="Back to pages"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="flex-1 min-w-0">
              <h1 className="truncate text-lg font-semibold text-neutral-900">
                {isEditMode
                  ? watchedTitle
                    ? `Edit: ${watchedTitle}`
                    : 'Edit Page'
                  : 'New Page'}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              {isEditMode && currentStatus === 'published' && (
                <button
                  type="button"
                  onClick={handleUnpublish}
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100 transition-colors disabled:opacity-50"
                >
                  Revert to Draft
                </button>
              )}

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors disabled:opacity-50 shadow-sm"
              >
                {isSaving ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Save size={15} />
                )}
                Save Draft
              </button>

              {currentStatus !== 'published' && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleSubmit(handlePublish)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors disabled:opacity-50 shadow-sm"
                >
                  {isSaving ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Globe size={15} />
                  )}
                  Publish
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row">
            {/* Left — main content (2/3) */}
            <div className="flex-1 space-y-5 lg:min-w-0">
              {/* Title */}
              <div>
                <input
                  {...register('title', { required: true })}
                  type="text"
                  placeholder="Page title"
                  className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-xl font-semibold text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              {/* Slug */}
              <SlugInput
                value={watchedSlug}
                onChange={(v) => setValue('slug', v)}
                title={watchedTitle}
              />

              {/* Editor Mode Tabs */}
              <div>
                <div className="border-b border-neutral-200">
                  <nav className="flex space-x-8">
                    <button
                      type="button"
                      onClick={() => setEditorMode('rich-text')}
                      className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                        editorMode === 'rich-text'
                          ? 'border-primary-500 text-primary-600'
                          : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
                      }`}
                    >
                      <Type className="inline w-4 h-4 mr-2" />
                      Rich Text
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorMode('page-builder')}
                      className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                        editorMode === 'page-builder'
                          ? 'border-primary-500 text-primary-600'
                          : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
                      }`}
                    >
                      <Blocks className="inline w-4 h-4 mr-2" />
                      Page Builder
                    </button>
                  </nav>
                </div>
                
                {/* Editor Content */}
                <div className="mt-4">
                  {editorMode === 'rich-text' ? (
                    <div>
                      <label className="mb-2 block text-sm font-medium text-neutral-700">
                        Content
                      </label>
                      <RichTextEditor
                        value={content}
                        onChange={setContent}
                        placeholder="Start writing your page content…"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="mb-2 block text-sm font-medium text-neutral-700">
                        Page Builder
                      </label>
                      <div className="border border-neutral-300 rounded-lg overflow-hidden">
                        <PageBuilder
                          layout={builderLayout}
                          onChange={setBuilderLayout}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right — sidebar (1/3) */}
            <div className="w-full space-y-5 lg:w-80 lg:shrink-0">
              {/* Status card */}
              <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
                <h3 className="mb-3 text-sm font-semibold text-neutral-700">
                  Status
                </h3>
                <div className="flex items-center gap-2">
                  <StatusBadge status={currentStatus} />
                  <span className="text-sm text-neutral-500">
                    {currentStatus === 'published'
                      ? 'This page is live'
                      : 'Not yet visible to visitors'}
                  </span>
                </div>
              </div>

              {/* SEO card */}
              <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
                <h3 className="mb-4 text-sm font-semibold text-neutral-700">
                  SEO
                </h3>
                <SEOFields
                  metaTitle={metaTitle}
                  metaDescription={metaDescription}
                  onMetaTitleChange={setMetaTitle}
                  onMetaDescriptionChange={setMetaDescription}
                />
              </div>

              {/* Danger zone (edit mode only) */}
              {isEditMode && (
                <div className="rounded-2xl border border-red-200 bg-white p-4 shadow-sm">
                  <h3 className="mb-3 text-sm font-semibold text-red-600">
                    Danger Zone
                  </h3>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deletePage.isPending}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-100 transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={15} />
                    Delete Page
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
