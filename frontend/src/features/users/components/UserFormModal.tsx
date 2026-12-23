import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Loader2 } from 'lucide-react'
import type { User } from '@/shared/types'
import type { CreateUserPayload, UpdateUserPayload } from '../services/userService'

// ── Schemas ──────────────────────────────────────────────────────────────────

const createSchema = z
  .object({
    name: z.string().min(2, 'Nama minimal 2 karakter'),
    email: z.string().email('Masukkan alamat email yang valid'),
    role: z.enum(['super_admin', 'admin', 'editor', 'viewer']),
    password: z.string().min(8, 'Kata sandi minimal 8 karakter'),
    password_confirmation: z.string().min(8, 'Harap konfirmasi kata sandi'),
  })
  .refine((d) => d.password === d.password_confirmation, {
    message: 'Konfirmasi kata sandi tidak cocok',
    path: ['password_confirmation'],
  })

const editSchema = z
  .object({
    name: z.string().min(2, 'Nama minimal 2 karakter'),
    email: z.string().email('Masukkan alamat email yang valid'),
    role: z.enum(['super_admin', 'admin', 'editor', 'viewer']),
    password: z.string().optional(),
    password_confirmation: z.string().optional(),
    is_active: z.boolean(),
  })
  .refine(
    (d) => {
      if (d.password && d.password.length > 0) {
        return d.password.length >= 8
      }
      return true
    },
    { message: 'Kata sandi minimal 8 karakter', path: ['password'] },
  )
  .refine(
    (d) => {
      if (d.password && d.password.length > 0) {
        return d.password === d.password_confirmation
      }
      return true
    },
    { message: 'Konfirmasi kata sandi tidak cocok', path: ['password_confirmation'] },
  )

type CreateFormValues = z.infer<typeof createSchema>
type EditFormValues = z.infer<typeof editSchema>

// ── Props ─────────────────────────────────────────────────────────────────────

interface UserFormModalProps {
  user?: User | null
  onClose: () => void
  onCreate: (payload: CreateUserPayload) => Promise<void>
  onUpdate: (id: number, payload: UpdateUserPayload) => Promise<void>
}

// ── Component ─────────────────────────────────────────────────────────────────

export function UserFormModal({ user, onClose, onCreate, onUpdate }: UserFormModalProps) {
  const isEdit = !!user

  // Create form
  const createForm = useForm<CreateFormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: { name: '', email: '', role: 'viewer', password: '', password_confirmation: '' },
  })

  // Edit form
  const editForm = useForm<EditFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      role: user?.roles?.[0] ?? 'viewer',
      password: '',
      password_confirmation: '',
      is_active: user?.is_active ?? true,
    },
  })

  // Reset edit form when user changes
  useEffect(() => {
    if (user) {
      editForm.reset({
        name: user.name,
        email: user.email,
        role: user.roles?.[0] ?? 'viewer',
        password: '',
        password_confirmation: '',
        is_active: user.is_active,
      })
    }
  }, [user, editForm])

  // ── Submit handlers ─────────────────────────────────────────────────────────

  const handleCreate = createForm.handleSubmit(async (values) => {
    await onCreate({
      name: values.name,
      email: values.email,
      role: values.role,
      password: values.password,
      password_confirmation: values.password_confirmation,
    })
    onClose()
  })

  const handleEdit = editForm.handleSubmit(async (values) => {
    const payload: UpdateUserPayload = {
      name: values.name,
      email: values.email,
      is_active: values.is_active,
    }
    if (values.password && values.password.length > 0) {
      payload.password = values.password
      payload.password_confirmation = values.password_confirmation
    }
    await onUpdate(user!.id, payload)
    onClose()
  })

  // ── Field error helper ──────────────────────────────────────────────────────

  function FieldError({ msg }: { msg: string | undefined }) {
    if (!msg) return null
    return <p className="mt-1 text-xs text-red-600">{msg}</p>
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  const isSubmitting = isEdit
    ? editForm.formState.isSubmitting
    : createForm.formState.isSubmitting

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Card */}
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
          <h2 className="text-base font-semibold text-neutral-900">
            {isEdit ? 'Sunting Pengguna' : 'Tambah Pengguna'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form body */}
        <form
          onSubmit={isEdit ? handleEdit : handleCreate}
          className="px-6 py-5 space-y-4"
          noValidate
        >
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1" htmlFor="user-name">
              Nama <span className="text-red-500">*</span>
            </label>
            <input
              id="user-name"
              type="text"
              autoComplete="off"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              {...(isEdit ? editForm.register('name') : createForm.register('name'))}
            />
            <FieldError
              msg={
                isEdit
                  ? editForm.formState.errors.name?.message
                  : createForm.formState.errors.name?.message
              }
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1" htmlFor="user-email">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              id="user-email"
              type="email"
              autoComplete="off"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              {...(isEdit ? editForm.register('email') : createForm.register('email'))}
            />
            <FieldError
              msg={
                isEdit
                  ? editForm.formState.errors.email?.message
                  : createForm.formState.errors.email?.message
              }
            />
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1" htmlFor="user-role">
              Peran <span className="text-red-500">*</span>
            </label>
            <select
              id="user-role"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
              {...(isEdit ? editForm.register('role') : createForm.register('role'))}
            >
              <option value="viewer">Pengamat</option>
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
              <option value="super_admin">Super Admin</option>
            </select>
            <FieldError
              msg={
                isEdit
                  ? editForm.formState.errors.role?.message
                  : createForm.formState.errors.role?.message
              }
            />
          </div>

          {/* Password */}
          <div>
            <label
              className="block text-sm font-medium text-neutral-700 mb-1"
              htmlFor="user-password"
            >
              Kata Sandi {!isEdit && <span className="text-red-500">*</span>}
            </label>
            {isEdit && (
              <p className="text-xs text-neutral-500 mb-1">Biarkan kosong jika tidak ingin mengubah kata sandi</p>
            )}
            <input
              id="user-password"
              type="password"
              autoComplete="new-password"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              {...(isEdit ? editForm.register('password') : createForm.register('password'))}
            />
            <FieldError
              msg={
                isEdit
                  ? editForm.formState.errors.password?.message
                  : createForm.formState.errors.password?.message
              }
            />
          </div>

          {/* Password Confirmation */}
          <div>
            <label
              className="block text-sm font-medium text-neutral-700 mb-1"
              htmlFor="user-password-confirm"
            >
              Konfirmasi Kata Sandi {!isEdit && <span className="text-red-500">*</span>}
            </label>
            <input
              id="user-password-confirm"
              type="password"
              autoComplete="new-password"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              {...(isEdit
                ? editForm.register('password_confirmation')
                : createForm.register('password_confirmation'))}
            />
            <FieldError
              msg={
                isEdit
                  ? editForm.formState.errors.password_confirmation?.message
                  : createForm.formState.errors.password_confirmation?.message
              }
            />
          </div>

          {/* Active toggle (edit only) */}
          {isEdit && (
            <div className="flex items-center gap-3">
              <input
                id="user-active"
                type="checkbox"
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                {...editForm.register('is_active')}
              />
              <label htmlFor="user-active" className="text-sm font-medium text-neutral-700">
                Akun aktif
              </label>
            </div>
          )}

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-2 border-t border-neutral-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-60 transition-colors"
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              {isEdit ? 'Simpan Perubahan' : 'Buat Pengguna'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
