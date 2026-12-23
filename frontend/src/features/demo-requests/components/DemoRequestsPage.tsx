import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Loader2,
  Mail,
  Save,
  Search,
  Trash2,
  User,
} from 'lucide-react'
import { useDemoRequestList, useDemoRequestMutations } from '../hooks/useDemoRequests'
import type { DemoRequestItem, DemoRequestStatus } from '@/shared/types'

const STATUS_META: Record<DemoRequestStatus, { label: string; badge: string }> = {
  new: { label: 'Baru', badge: 'bg-blue-600/10 text-blue-600' },
  contacted: { label: 'Dihubungi', badge: 'bg-amber-600/10 text-amber-700' },
  scheduled: { label: 'Terjadwal', badge: 'bg-emerald-600/10 text-emerald-600' },
  archived: { label: 'Diarsipkan', badge: 'bg-slate-200 text-slate-700' },
}

export default function DemoRequestsPage() {
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [notesDraft, setNotesDraft] = useState<Record<number, string>>({})

  const { data, isLoading } = useDemoRequestList({ page, status: statusFilter, search })
  const { updateDemoRequest, deleteDemoRequest } = useDemoRequestMutations()

  const items = data?.data ?? []
  const counts = data?.counts

  async function handleStatusChange(item: DemoRequestItem, nextStatus: DemoRequestStatus) {
    try {
      await updateDemoRequest.mutateAsync({ id: item.id, payload: { status: nextStatus } })
      toast.success('Status permintaan demo diperbarui')
    } catch {
      toast.error('Gagal memperbarui status')
    }
  }

  async function handleSaveNotes(item: DemoRequestItem) {
    const draft = notesDraft[item.id] ?? item.admin_notes ?? ''
    try {
      await updateDemoRequest.mutateAsync({ id: item.id, payload: { admin_notes: draft } })
      toast.success('Catatan admin disimpan')
    } catch {
      toast.error('Gagal menyimpan catatan')
    }
  }

  async function handleDelete(item: DemoRequestItem) {
    if (!window.confirm(`Hapus permintaan demo dari ${item.name} (${item.institution})?`)) return
    try {
      await deleteDemoRequest.mutateAsync(item.id)
      toast.success('Permintaan demo dihapus')
    } catch {
      toast.error('Gagal menghapus permintaan demo')
    }
  }

  return (
    <div className="min-h-full bg-slate-50 px-5 py-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.03em] text-slate-900">
            Inbox Permintaan Demo
          </h1>
          <p className="mt-0.5 text-[14px] font-medium tracking-[-0.015em] text-slate-700">
            Seluruh pengajuan demonstrasi produk dari formulir Beranda tersimpan langsung di sini.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="rounded-[24px] bg-white p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'new', 'contacted', 'scheduled', 'archived'] as const).map((st) => {
              const active = statusFilter === st
              const label = st === 'all' ? 'Semua' : STATUS_META[st].label
              const count = counts?.[st] ?? 0
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setStatusFilter(st)
                    setPage(1)
                  }}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold tracking-[-0.015em] transition-colors ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {label} ({count})
                </button>
              )
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Cari nama, institusi, email..."
              className="input pl-9 text-sm"
            />
          </div>
        </div>

        {/* Inbox List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="rounded-[24px] bg-white p-12 flex justify-center shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-[24px] bg-white p-12 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <Inbox className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-700">
                Belum ada permintaan demo pada filter ini.
              </p>
            </div>
          ) : (
            items.map((item) => {
              const meta = STATUS_META[item.status] ?? STATUS_META.new
              const currentNote = notesDraft[item.id] ?? item.admin_notes ?? ''
              return (
                <div
                  key={item.id}
                  className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <h2
                          className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800 whitespace-nowrap truncate"
                          title={item.name}
                        >
                          {item.name}
                        </h2>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[-0.015em] ${meta.badge}`}
                        >
                          {meta.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Building2 size={14} className="text-slate-500" />
                          {item.institution}
                        </span>
                        {item.role && (
                          <span className="inline-flex items-center gap-1">
                            <User size={14} className="text-slate-500" />
                            {item.role}
                          </span>
                        )}
                        <a
                          href={`mailto:${item.email}`}
                          className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                        >
                          <Mail size={14} />
                          {item.email}
                        </a>
                        <span>
                          {new Date(item.created_at).toLocaleString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          handleStatusChange(item, e.target.value as DemoRequestStatus)
                        }
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        <option value="new">Baru</option>
                        <option value="contacted">Dihubungi</option>
                        <option value="scheduled">Terjadwal</option>
                        <option value="archived">Diarsipkan</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        title="Hapus permintaan"
                        className="rounded-xl p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {item.notes && (
                    <div className="rounded-xl bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
                      <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600 mb-1">
                        Catatan Pengaju
                      </p>
                      {item.notes}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={currentNote}
                      onChange={(e) =>
                        setNotesDraft((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      placeholder="Tambahkan catatan tindak lanjut tim admin..."
                      className="input flex-1 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveNotes(item)}
                      disabled={updateDemoRequest.isPending}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600 transition-colors shrink-0"
                    >
                      <Save size={14} />
                      Simpan Catatan
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Pagination */}
        {data?.meta && data.meta.last_page > 1 && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={data.meta.current_page <= 1}
              className="inline-flex items-center gap-1 rounded-[24px] bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-[0_8px_30px_rgb(0,0,0,0.04)] disabled:opacity-50"
            >
              <ChevronLeft size={16} className="text-slate-500" />
              Sebelumnya
            </button>
            <span className="text-xs font-medium text-slate-600 tabular-nums">
              Halaman {data.meta.current_page} dari {data.meta.last_page} ({data.meta.total} total)
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(data.meta.last_page, p + 1))}
              disabled={data.meta.current_page >= data.meta.last_page}
              className="inline-flex items-center gap-1 rounded-[24px] bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-[0_8px_30px_rgb(0,0,0,0.04)] disabled:opacity-50"
            >
              Berikutnya
              <ChevronRight size={16} className="text-slate-500" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
