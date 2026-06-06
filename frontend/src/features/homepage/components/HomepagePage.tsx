import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { Save, Loader2, LayoutDashboard, Blocks } from 'lucide-react'
import { format } from 'date-fns'
import { useHomepageConfig, useHomepageMutation } from '../hooks/useHomepage'
import { PageBuilder } from '@/features/page-builder'
import type { HomepageConfigData } from '@/shared/types'
import type { PageBuilderLayout } from '@/features/page-builder/types'

// ── Inline Toggle Switch ────────────────────────────────────────────────────

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <div
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 rounded-full transition-colors ${
          checked ? 'bg-primary-600' : 'bg-neutral-300'
        }`}
      >
        <div
          className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </div>
      <span className="text-sm font-medium text-neutral-700">{label}</span>
    </label>
  )
}

// ── Skeleton Loading ─────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm animate-pulse">
      <div className="h-5 w-40 bg-neutral-200 rounded mb-6" />
      <div className="space-y-4">
        <div className="h-4 w-24 bg-neutral-200 rounded" />
        <div className="h-10 bg-neutral-100 rounded-xl" />
        <div className="h-4 w-24 bg-neutral-200 rounded" />
        <div className="h-20 bg-neutral-100 rounded-xl" />
        <div className="h-4 w-24 bg-neutral-200 rounded" />
        <div className="h-10 bg-neutral-100 rounded-xl" />
      </div>
    </div>
  )
}

// ── Feature Block Card ───────────────────────────────────────────────────────

interface FeatureBlockCardProps {
  index: 1 | 2 | 3
  enabled: boolean
  title: string | null
  desc: string | null
  onEnabledChange: (v: boolean) => void
  onTitleChange: (v: string) => void
  onDescChange: (v: string) => void
}

function FeatureBlockCard({
  index,
  enabled,
  title,
  desc,
  onEnabledChange,
  onTitleChange,
  onDescChange,
}: FeatureBlockCardProps) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-semibold text-neutral-800">Block {index}</h3>
        <Toggle checked={enabled} onChange={onEnabledChange} label="Enable" />
      </div>

      <div className={`space-y-4 ${!enabled ? 'opacity-60 pointer-events-none' : ''}`}>
        <div>
          <label className="label">Title</label>
          <input
            type="text"
            value={title ?? ''}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Block title…"
            className="input"
            disabled={!enabled}
          />
        </div>

        <div>
          <label className="label">Description</label>
          <textarea
            value={desc ?? ''}
            onChange={(e) => onDescChange(e.target.value)}
            placeholder="Block description…"
            rows={3}
            disabled={!enabled}
            className="input resize-none"
          />
        </div>
      </div>
    </div>
  )
}

// ── Main Page ────────────────────────────────────────────────────────────────

type Tab = 'sections' | 'builder'

export default function HomepagePage() {
  const [activeTab, setActiveTab] = useState<Tab>('sections')
  const [form, setForm] = useState<Partial<HomepageConfigData>>({})
  const [builderLayout, setBuilderLayout] = useState<PageBuilderLayout | null>(null)

  const { data, isLoading } = useHomepageConfig()
  const mutation = useHomepageMutation()

  // Populate form when data loads
  useEffect(() => {
    if (data) {
      setForm(data)
      setBuilderLayout(data.builder_layout || null)
      
      // Auto-select tab based on existing content
      if (data.builder_layout && data.builder_layout.blocks?.length > 0) {
        setActiveTab('builder')
      }
    }
  }, [data])

  const update = (key: keyof HomepageConfigData, value: unknown) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  async function handleSave() {
    try {
      const payload = {
        ...form,
        builder_layout: builderLayout,
      }
      await mutation.mutateAsync(payload)
      toast.success('Homepage saved')
    } catch {
      toast.error('Failed to save homepage')
    }
  }

  const isSaving = mutation.isPending

  // ── Render ─────────────────────────────────────────────────────────────

  return (
    <div className="min-h-full bg-neutral-50">
      {/* Page header */}
      <div className="border-b border-neutral-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold text-neutral-900">Homepage</h1>
            {data?.updated_at && (
              <p className="text-xs text-neutral-400 mt-0.5">
                Last updated{' '}
                {format(new Date(data.updated_at), 'MMM d, yyyy HH:mm')}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || isLoading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors disabled:opacity-50 shadow-sm"
          >
            {isSaving ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Save size={15} />
            )}
            Save Changes
          </button>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="border-b border-neutral-200 bg-white px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-4xl">
          <button
            type="button"
            onClick={() => setActiveTab('sections')}
            className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'sections'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
            }`}
          >
            <LayoutDashboard size={15} />
            Sections
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('builder')}
            className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'builder'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
            }`}
          >
            <Blocks size={15} />
            Page Builder
          </button>
        </div>
      </div>

      {/* Tab content */}
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'sections' && (
          <div className="space-y-6">
            {isLoading ? (
              <>
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </>
            ) : (
              <>
                {/* Hero Section */}
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                  <h2 className="text-base font-semibold text-neutral-800 mb-5">
                    Hero Section
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label className="label">Title</label>
                      <input
                        type="text"
                        value={form.hero_title ?? ''}
                        onChange={(e) => update('hero_title', e.target.value)}
                        placeholder="Hero headline…"
                        className="input"
                      />
                    </div>

                    <div>
                      <label className="label">Subtitle</label>
                      <textarea
                        value={form.hero_subtitle ?? ''}
                        onChange={(e) => update('hero_subtitle', e.target.value)}
                        placeholder="Hero subtitle or description…"
                        rows={3}
                        className="input resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="label">CTA Button Label</label>
                        <input
                          type="text"
                          value={form.hero_cta_label ?? ''}
                          onChange={(e) => update('hero_cta_label', e.target.value)}
                          placeholder="e.g. Get Started"
                          className="input"
                        />
                      </div>

                      <div>
                        <label className="label">CTA Button URL</label>
                        <input
                          type="text"
                          value={form.hero_cta_url ?? ''}
                          onChange={(e) => update('hero_cta_url', e.target.value)}
                          placeholder="/contact"
                          className="input"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="label">Background Image</label>
                      {form.hero_bg_image_id ? (
                        <div className="flex items-center gap-3">
                          <input
                            type="number"
                            value={form.hero_bg_image_id}
                            onChange={(e) =>
                              update(
                                'hero_bg_image_id',
                                e.target.value ? parseInt(e.target.value, 10) : null,
                              )
                            }
                            className="input w-40"
                          />
                          <button
                            type="button"
                            onClick={() => update('hero_bg_image_id', null)}
                            className="text-xs text-red-500 hover:text-red-700"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-neutral-400 italic">
                            No image set
                          </span>
                          <input
                            type="number"
                            placeholder="Enter image ID…"
                            onChange={(e) =>
                              update(
                                'hero_bg_image_id',
                                e.target.value ? parseInt(e.target.value, 10) : null,
                              )
                            }
                            className="input w-40"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Feature Blocks */}
                <div>
                  <h2 className="text-base font-semibold text-neutral-800 mb-4 px-1">
                    Feature Blocks
                  </h2>

                  <div className="space-y-4">
                    <FeatureBlockCard
                      index={1}
                      enabled={form.feature_block_1_enabled ?? false}
                      title={form.feature_block_1_title ?? null}
                      desc={form.feature_block_1_desc ?? null}
                      onEnabledChange={(v) => update('feature_block_1_enabled', v)}
                      onTitleChange={(v) => update('feature_block_1_title', v)}
                      onDescChange={(v) => update('feature_block_1_desc', v)}
                    />

                    <FeatureBlockCard
                      index={2}
                      enabled={form.feature_block_2_enabled ?? false}
                      title={form.feature_block_2_title ?? null}
                      desc={form.feature_block_2_desc ?? null}
                      onEnabledChange={(v) => update('feature_block_2_enabled', v)}
                      onTitleChange={(v) => update('feature_block_2_title', v)}
                      onDescChange={(v) => update('feature_block_2_desc', v)}
                    />

                    <FeatureBlockCard
                      index={3}
                      enabled={form.feature_block_3_enabled ?? false}
                      title={form.feature_block_3_title ?? null}
                      desc={form.feature_block_3_desc ?? null}
                      onEnabledChange={(v) => update('feature_block_3_enabled', v)}
                      onTitleChange={(v) => update('feature_block_3_title', v)}
                      onDescChange={(v) => update('feature_block_3_desc', v)}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'builder' && (
          <div>
            <div className="mb-4">
              <h2 className="text-base font-semibold text-neutral-800">
                Page Builder
              </h2>
              <p className="text-sm text-neutral-500 mt-1">
                Design your homepage with drag-and-drop blocks. When using the page builder, the sections tab content will be ignored.
              </p>
            </div>
            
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
  )
}
