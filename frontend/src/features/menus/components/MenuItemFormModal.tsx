import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2 } from 'lucide-react'
import type { MenuItemData } from '@/shared/types'

const schema = z.object({
  label: z.string().min(1, 'Label is required'),
  url: z.string().min(1, 'URL is required'),
  parent_id: z.number().nullable().optional(),
})

type FormValues = z.infer<typeof schema>

interface Props {
  menuId: number
  item?: MenuItemData | null
  existingItems: MenuItemData[]
  onClose: () => void
  onSave: (payload: {
    label: string
    url: string
    parent_id: number | null
  }) => Promise<void>
}

export function MenuItemFormModal({
  item,
  existingItems,
  onClose,
  onSave,
}: Props) {
  const isEdit = !!item

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      label: item?.label ?? '',
      url: item?.url ?? '/',
      parent_id: item?.parent_id ?? null,
    },
  })

  useEffect(() => {
    if (item) {
      reset({ label: item.label, url: item.url, parent_id: item.parent_id })
    } else {
      reset({ label: '', url: '/', parent_id: null })
    }
  }, [item, reset])

  const onSubmit = handleSubmit(async (values) => {
    await onSave({
      label: values.label,
      url: values.url,
      parent_id: values.parent_id ?? null,
    })
    onClose()
  })

  // Top-level items only (no parent) — and exclude the item being edited
  const topLevelItems = existingItems.filter(
    (i) => i.parent_id === null && i.id !== item?.id,
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-neutral-100">
        {/* Enhanced header */}
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-5 bg-gradient-to-br from-neutral-50 to-white rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
              {isEdit ? '✏️' : '➕'}
            </div>
            <h2 className="text-base font-semibold text-neutral-900">
              {isEdit ? 'Edit Menu Item' : 'Add Menu Item'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-all duration-200"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Enhanced form */}
        <form onSubmit={onSubmit} noValidate className="px-6 py-6 space-y-5">
          {/* Label */}
          <div>
            <label className="block text-sm font-semibold text-neutral-700 mb-2" htmlFor="item-label">
              Label <span className="text-red-500">*</span>
            </label>
            <input
              id="item-label"
              type="text"
              {...register('label')}
              className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
              placeholder="e.g. Home, About Us, Services"
            />
            {errors.label && (
              <p className="mt-2 text-xs text-red-600 flex items-center gap-1">
                <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                {errors.label.message}
              </p>
            )}
          </div>

          {/* URL */}
          <div>
            <label className="block text-sm font-semibold text-neutral-700 mb-2" htmlFor="item-url">
              URL <span className="text-red-500">*</span>
            </label>
            <input
              id="item-url"
              type="text"
              {...register('url')}
              className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
              placeholder="https://example.com or /relative-path"
            />
            {errors.url && (
              <p className="mt-2 text-xs text-red-600 flex items-center gap-1">
                <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                {errors.url.message}
              </p>
            )}
            <p className="mt-2 text-xs text-neutral-500">
              💡 Use relative paths like "/about" for internal pages or full URLs for external links
            </p>
          </div>

          {/* Parent */}
          {topLevelItems.length > 0 && (
            <div>
              <label
                className="block text-sm font-semibold text-neutral-700 mb-2"
                htmlFor="item-parent"
              >
                Parent item (optional)
              </label>
              <select
                id="item-parent"
                {...register('parent_id', {
                  setValueAs: (v) => (v === '' || v === 'null' ? null : Number(v)),
                })}
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200"
              >
                <option value="null">— Top-level item —</option>
                {topLevelItems.map((i) => (
                  <option key={i.id} value={i.id}>
                    ↳ {i.label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-neutral-500">
                🏗️ Create sub-menus with maximum 2 levels of nesting
              </p>
            </div>
          )}

          {/* Enhanced footer */}
          <div className="flex justify-end gap-3 pt-4 border-t border-neutral-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-all duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:from-primary-600 hover:to-primary-700 disabled:opacity-60 transition-all duration-200 shadow-lg shadow-primary-500/25"
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              {isEdit ? 'Save Changes' : 'Add Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
