import { Loader2 } from 'lucide-react'
import type { User } from '@/shared/types'

interface ConfirmDeactivateModalProps {
  user: User
  onClose: () => void
  onConfirm: () => Promise<void>
  isLoading?: boolean
}

export function ConfirmDeactivateModal({
  user,
  onClose,
  onConfirm,
  isLoading = false,
}: ConfirmDeactivateModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-sm rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="border-b border-neutral-200 px-6 py-4">
          <h2 className="text-base font-semibold text-neutral-900">Deactivate User</h2>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <p className="text-sm text-neutral-600">
            Are you sure you want to deactivate{' '}
            <span className="font-medium text-neutral-900">{user.name}</span>? They will no longer
            be able to log in.
          </p>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t border-neutral-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60 transition-colors"
          >
            {isLoading && <Loader2 size={14} className="animate-spin" />}
            Deactivate
          </button>
        </div>
      </div>
    </div>
  )
}
