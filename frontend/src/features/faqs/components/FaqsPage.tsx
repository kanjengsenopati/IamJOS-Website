import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  HelpCircle,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { useFaqList, useFaqMutations } from '../hooks/useFaqs'
import type { ContentStatus, FaqItem } from '@/shared/types'

interface FaqFormState {
  question: string
  question_en: string
  answer: string
  answer_en: string
  status: ContentStatus
}

const EMPTY_FORM: FaqFormState = {
  question: '',
  question_en: '',
  answer: '',
  answer_en: '',
  status: 'published',
}

export default function FaqsPage() {
  const { data: faqs = [], isLoading } = useFaqList()
  const { createFaq, updateFaq, deleteFaq, reorderFaqs } = useFaqMutations()

  const [editing, setEditing] = useState<FaqItem | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState<FaqFormState>(EMPTY_FORM)

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  function openEdit(item: FaqItem) {
    setEditing(item)
    setForm({
      question: item.question || '',
      question_en: item.question_en || '',
      answer: item.answer || '',
      answer_en: item.answer_en || '',
      status: item.status || 'published',
    })
    setModalOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.question.trim() || !form.answer.trim()) return

    try {
      if (editing) {
        await updateFaq.mutateAsync({
          id: editing.id,
          payload: {
            question: form.question.trim(),
            question_en: form.question_en.trim() || null,
            answer: form.answer.trim(),
            answer_en: form.answer_en.trim() || null,
            status: form.status,
          },
        })
        toast.success('FAQ berhasil diperbarui')
      } else {
        await createFaq.mutateAsync({
          question: form.question.trim(),
          question_en: form.question_en.trim() || null,
          answer: form.answer.trim(),
          answer_en: form.answer_en.trim() || null,
          order_index: faqs.length + 1,
          status: form.status,
        })
        toast.success('FAQ baru berhasil ditambahkan')
      }
      setModalOpen(false)
    } catch {
      toast.error('Gagal menyimpan FAQ')
    }
  }

  async function handleDelete(item: FaqItem) {
    if (!window.confirm(`Hapus FAQ "${item.question}"?`)) return
    try {
      await deleteFaq.mutateAsync(item.id)
      toast.success('FAQ dihapus')
    } catch {
      toast.error('Gagal menghapus FAQ')
    }
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= faqs.length) return

    const reordered = [...faqs]
    const [moved] = reordered.splice(index, 1)
    reordered.splice(targetIndex, 0, moved)

    try {
      await reorderFaqs.mutateAsync(
        reordered.map((item, idx) => ({ id: item.id, order_index: idx + 1 })),
      )
      toast.success('Urutan FAQ diperbarui')
    } catch {
      toast.error('Gagal mengubah urutan FAQ')
    }
  }

  return (
    <div className="min-h-full bg-slate-50 px-5 py-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-bold tracking-[-0.03em] text-slate-900">
              Manajemen FAQ
            </h1>
            <p className="mt-0.5 text-[14px] font-medium tracking-[-0.015em] text-slate-700">
              Kelola pertanyaan yang sering diajukan (ID &amp; EN) yang tampil dinamis di Beranda.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold tracking-[-0.015em] text-white hover:bg-blue-700 transition-colors"
          >
            <Plus size={16} />
            Tambah FAQ
          </button>
        </div>

        <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          {isLoading ? (
            <div className="py-12 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            </div>
          ) : faqs.length === 0 ? (
            <div className="py-12 text-center">
              <HelpCircle className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-700">Belum ada FAQ tersimpan.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {faqs.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-xs font-bold tabular-nums text-blue-600">
                        {idx + 1}
                      </span>
                      <h2
                        className="text-[15px] font-semibold tracking-[-0.02em] text-slate-800 whitespace-nowrap truncate"
                        title={item.question}
                      >
                        {item.question}
                      </h2>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[-0.015em] ${
                          item.status === 'published'
                            ? 'bg-emerald-600/10 text-emerald-600'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {item.status === 'published' ? 'Terbit' : 'Draf'}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed tracking-[-0.015em] text-slate-700">
                      {item.answer}
                    </p>
                    {item.question_en && (
                      <p className="text-xs font-medium tracking-[-0.015em] text-slate-600 pt-1">
                        <span className="font-bold text-slate-700">EN:</span> {item.question_en}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMove(idx, -1)}
                      disabled={idx === 0 || reorderFaqs.isPending}
                      title="Naikkan urutan"
                      className="rounded-lg bg-white p-2 text-slate-600 hover:text-blue-600 disabled:opacity-40 shadow-sm"
                    >
                      <ArrowUp size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(idx, 1)}
                      disabled={idx === faqs.length - 1 || reorderFaqs.isPending}
                      title="Turunkan urutan"
                      className="rounded-lg bg-white p-2 text-slate-600 hover:text-blue-600 disabled:opacity-40 shadow-sm"
                    >
                      <ArrowDown size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      title="Edit FAQ"
                      className="rounded-lg bg-white p-2 text-slate-600 hover:text-blue-600 shadow-sm"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      title="Hapus FAQ"
                      className="rounded-lg bg-white p-2 text-red-600 hover:bg-red-50 shadow-sm"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 mb-5">
              <h2 className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800">
                {editing ? 'Edit FAQ' : 'Tambah FAQ Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                  Pertanyaan (Bahasa Indonesia) *
                </label>
                <input
                  type="text"
                  required
                  value={form.question}
                  onChange={(e) => setForm({ ...form, question: e.target.value })}
                  className="input"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                  Jawaban (Bahasa Indonesia) *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.answer}
                  onChange={(e) => setForm({ ...form, answer: e.target.value })}
                  className="input resize-none"
                />
              </div>

              <div className="border-t border-slate-100 pt-4">
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                  Question (English — Opsional)
                </label>
                <input
                  type="text"
                  value={form.question_en}
                  onChange={(e) => setForm({ ...form, question_en: e.target.value })}
                  className="input"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                  Answer (English — Opsional)
                </label>
                <textarea
                  rows={3}
                  value={form.answer_en}
                  onChange={(e) => setForm({ ...form, answer_en: e.target.value })}
                  className="input resize-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
                  Status Publikasi
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as ContentStatus })}
                  className="input"
                >
                  <option value="published">Terbit (Tampil di Publik)</option>
                  <option value="draft">Draf (Sembunyikan)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={createFaq.isPending || updateFaq.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {(createFaq.isPending || updateFaq.isPending) && (
                    <Loader2 size={15} className="animate-spin" />
                  )}
                  Simpan FAQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
