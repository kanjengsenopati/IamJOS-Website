import { Link } from 'react-router-dom'
import {
  FileText, File, Image, Users,
  BookOpen, Newspaper, Calendar, RefreshCw,
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useDashboardStats } from '../hooks/useDashboardStats'
import { StatCard } from './StatCard'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const { data: stats, isLoading, isError, refetch } = useDashboardStats()

  // When loading, pass undefined values — StatCard handles skeleton rendering
  const v = (n: number | undefined) => (isLoading ? undefined : n)

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="border-b border-[#A7B5C4]/40 pb-5">
        <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-1">
          Ringkasan Konten &amp; Editorial
        </p>
        <h1 className="font-serif text-3xl font-medium tracking-[-0.02em] text-[#101D35]">
          Dasbor
        </h1>
        {user && (
          <p className="mt-1 text-sm tracking-[-0.015em] text-slate-600">
            Masuk sebagai <span className="font-semibold text-[#101D35]">{user.name}</span>
          </p>
        )}
      </div>

      {/* Error state */}
      {isError && (
        <div className="flex items-center gap-3 border border-red-200 bg-red-50 px-5 py-4">
          <RefreshCw size={16} className="shrink-0 text-red-600" />
          <p className="text-sm text-red-700">
            Gagal memuat statistik. Silakan{' '}
            <button
              onClick={() => refetch()}
              className="font-semibold underline underline-offset-2 hover:text-red-900"
            >
              muat ulang
            </button>
            .
          </p>
        </div>
      )}

      {/* Main stats grid — 6 cards */}
      <div>
        <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
          Ringkasan Utama
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <StatCard icon={FileText} label="Total Artikel" value={v(stats?.total_posts)} color="blue" />
          <StatCard icon={File}     label="Halaman Terbit" value={v(stats?.published_pages)} color="green" />
          <StatCard icon={Image}    label="Berkas Media"     value={v(stats?.total_media)} color="purple" />
          <StatCard icon={Users}    label="Pengguna Aktif"   value={v(stats?.total_users)} color="orange" />
          <StatCard icon={FileText} label="Draf Artikel"     value={v(stats?.draft_posts)} color="yellow" />
          <StatCard icon={File}     label="Draf Halaman"     value={v(stats?.draft_pages)} color="gray" />
        </div>
      </div>

      {/* Post type breakdown */}
      <div>
        <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
          Publikasi Berdasarkan Jenis
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard icon={BookOpen}  label="Artikel Blog" value={v(stats?.published_posts?.blog)}  color="blue" />
          <StatCard icon={Newspaper} label="Berita"       value={v(stats?.published_posts?.news)}  color="green" />
          <StatCard icon={Calendar}  label="Agenda"       value={v(stats?.published_posts?.event)} color="orange" />
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-600">
          Aksi Cepat
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/posts/new"
            className="inline-flex items-center gap-2 border border-[#101D35] bg-[#101D35] px-5 py-2.5 text-sm font-semibold tracking-[-0.015em] text-[#F6F7F5] transition-colors hover:bg-[#3C7892] hover:border-[#3C7892]"
          >
            + Buat Artikel
          </Link>
          <Link
            to="/admin/pages/new"
            className="inline-flex items-center gap-2 border border-[#A7B5C4] bg-white px-5 py-2.5 text-sm font-semibold tracking-[-0.015em] text-[#101D35] transition-colors hover:border-[#101D35]"
          >
            + Buat Halaman
          </Link>
          <Link
            to="/admin/media"
            className="inline-flex items-center gap-2 border border-[#A7B5C4] bg-white px-5 py-2.5 text-sm font-semibold tracking-[-0.015em] text-[#101D35] transition-colors hover:border-[#101D35]"
          >
            Unggah Media
          </Link>
        </div>
      </div>
    </div>
  )
}
