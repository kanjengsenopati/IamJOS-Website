import { useState, useEffect } from 'react'
import { Search, UserPlus, Pencil, UserX, ChevronLeft, ChevronRight, Users } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { getPrimaryRole } from '@/shared/types'
import type { User, UserRole } from '@/shared/types'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useUsers } from '../hooks/useUsers'
import type { CreateUserPayload, UpdateUserPayload } from '../services/userService'
import { RoleBadge } from './RoleBadge'
import { UserFormModal } from './UserFormModal'
import { ConfirmDeactivateModal } from './ConfirmDeactivateModal'

// ── Skeleton row ──────────────────────────────────────────────────────────────

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-neutral-200" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-28 rounded bg-neutral-200" />
            <div className="h-3 w-36 rounded bg-neutral-200" />
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="h-5 w-20 rounded-full bg-neutral-200" />
      </td>
      <td className="px-6 py-4">
        <div className="h-5 w-16 rounded-full bg-neutral-200" />
      </td>
      <td className="px-6 py-4">
        <div className="flex gap-2">
          <div className="h-8 w-8 rounded-lg bg-neutral-200" />
          <div className="h-8 w-8 rounded-lg bg-neutral-200" />
        </div>
      </td>
    </tr>
  )
}

// ── Avatar ────────────────────────────────────────────────────────────────────

function UserAvatar({ name }: { name: string }) {
  const initial = name.charAt(0).toUpperCase()
  const colors = [
    'bg-violet-500',
    'bg-blue-500',
    'bg-emerald-500',
    'bg-amber-500',
    'bg-rose-500',
    'bg-cyan-500',
  ]
  const color = colors[name.charCodeAt(0) % colors.length]

  return (
    <div
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${color} text-sm font-bold text-white`}
    >
      {initial}
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function UsersPage() {
  const { user: currentUser } = useAuthStore()
  const primaryRole = currentUser ? getPrimaryRole(currentUser) : null
  const canManageUsers = primaryRole === 'super_admin' || primaryRole === 'admin'

  // Modal state
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [deactivatingUser, setDeactivatingUser] = useState<User | null>(null)

  // Search + debounce
  const [rawSearch, setRawSearch] = useState('')
  const debouncedSearch = useDebounce(rawSearch, 300)

  const {
    query,
    page,
    setPage,
    setSearch,
    createMutation,
    updateMutation,
    deactivateMutation,
    assignRoleMutation,
  } = useUsers()

  // Sync debounced search into the hook
  useEffect(() => {
    setSearch(debouncedSearch)
    setPage(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  // ── Derived data ────────────────────────────────────────────────────────────

  const users = query.data?.data ?? []
  const meta = query.data?.meta
  const totalPages = meta?.last_page ?? 1

  // ── Handlers ────────────────────────────────────────────────────────────────

  async function handleCreate(payload: CreateUserPayload) {
    await createMutation.mutateAsync(payload)
  }

  async function handleUpdate(id: number, payload: UpdateUserPayload) {
    await updateMutation.mutateAsync({ id, payload })
  }

  async function handleAssignRole(userId: number, role: UserRole) {
    await assignRoleMutation.mutateAsync({ id: userId, role })
  }

  async function handleDeactivate() {
    if (!deactivatingUser) return
    await deactivateMutation.mutateAsync(deactivatingUser.id)
    setDeactivatingUser(null)
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-full bg-neutral-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-medium text-[#101D35]">Pengguna</h1>
            <p className="mt-0.5 text-sm text-slate-600">
              Kelola akun pengguna dan hak akses peran
            </p>
          </div>
          {canManageUsers && (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 border border-[#101D35] bg-[#101D35] px-4 py-2.5 text-sm font-semibold text-[#F6F7F5] hover:bg-[#3C7892] hover:border-[#3C7892] transition-colors"
            >
              <UserPlus size={16} />
              Tambah Pengguna
            </button>
          )}
        </div>

        {/* Search */}
        <div className="mb-4">
          <div className="relative max-w-sm">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
            />
            <input
              type="search"
              placeholder="Cari pengguna…"
              value={rawSearch}
              onChange={(e) => setRawSearch(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 bg-white py-2.5 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Table card */}
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-neutral-200">
            <thead className="bg-neutral-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500"
                >
                  User
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-[-0.015em] text-slate-600"
                >
                  Peran
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-[-0.015em] text-slate-600"
                >
                  Status
                </th>
                {canManageUsers && (
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-[-0.015em] text-slate-600"
                  >
                    Aksi
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 bg-white">
              {query.isLoading
                ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                : users.length === 0
                  ? (
                    <tr>
                      <td
                        colSpan={canManageUsers ? 4 : 3}
                        className="py-16 text-center"
                      >
                        <div className="flex flex-col items-center gap-2 text-neutral-400">
                          <Users size={36} strokeWidth={1.5} />
                          <p className="text-sm font-medium">Tidak ada pengguna ditemukan</p>
                          {rawSearch && (
                            <p className="text-xs">
                              Coba sesuaikan pencarian atau{' '}
                              <button
                                className="text-[#3C7892] hover:underline"
                                onClick={() => setRawSearch('')}
                              >
                                hapus filter
                              </button>
                            </p>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                  : users.map((u) => (
                    <tr key={u.id} className="hover:bg-neutral-50 transition-colors">
                      {/* User */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={u.name} />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-neutral-900">{u.name}</p>
                            <p className="truncate text-xs text-neutral-500">{u.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-6 py-4">
                        {canManageUsers ? (
                          <select
                            value={u.roles?.[0] ?? 'viewer'}
                            onChange={(e) => handleAssignRole(u.id, e.target.value as UserRole)}
                            disabled={assignRoleMutation.isPending}
                            className="text-xs rounded-lg border border-neutral-200 px-2 py-1 font-medium focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 bg-white"
                          >
                            <option value="viewer">Pengamat</option>
                            <option value="editor">Editor</option>
                            <option value="admin">Admin</option>
                            <option value="super_admin">Super Admin</option>
                          </select>
                        ) : (
                          <RoleBadge role={u.roles?.[0] ?? 'viewer'} />
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        {u.is_active ? (
                          <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                            Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-500">
                            Nonaktif
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      {canManageUsers && (
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              title="Sunting pengguna"
                              onClick={() => setEditingUser(u)}
                              className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 transition-colors"
                            >
                              <Pencil size={15} />
                            </button>
                            {u.is_active && (
                              <button
                                type="button"
                                title="Nonaktifkan pengguna"
                                onClick={() => setDeactivatingUser(u)}
                                className="rounded-lg p-1.5 text-neutral-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                              >
                                <UserX size={15} />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
            </tbody>
          </table>

          {/* Pagination */}
          {meta && totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-neutral-200 bg-neutral-50 px-6 py-3">
              <p className="text-xs text-neutral-500">
                {meta.total} pengguna &middot; Halaman {meta.current_page} dari{' '}
                {totalPages}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      p === page
                        ? 'bg-primary-600 text-white'
                        : 'text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                  className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Next page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <UserFormModal
          user={null}
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
        />
      )}

      {/* Edit Modal */}
      {editingUser && (
        <UserFormModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
        />
      )}

      {/* Deactivate Confirmation */}
      {deactivatingUser && (
        <ConfirmDeactivateModal
          user={deactivatingUser}
          onClose={() => setDeactivatingUser(null)}
          onConfirm={handleDeactivate}
          isLoading={deactivateMutation.isPending}
        />
      )}
    </div>
  )
}
