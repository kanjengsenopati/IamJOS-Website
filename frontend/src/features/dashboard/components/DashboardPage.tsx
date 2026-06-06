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
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
        {user && (
          <p className="mt-1 text-sm text-neutral-500">
            Welcome back, <span className="font-medium text-neutral-700">{user.name}</span>
          </p>
        )}
      </div>

      {/* Error state */}
      {isError && (
        <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 px-5 py-4">
          <RefreshCw size={16} className="shrink-0 text-red-500" />
          <p className="text-sm text-red-700">
            Could not load statistics. Please{' '}
            <button
              onClick={() => refetch()}
              className="font-medium underline underline-offset-2 hover:text-red-900"
            >
              refresh
            </button>
            .
          </p>
        </div>
      )}

      {/* Main stats grid — 6 cards */}
      <div>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
          Overview
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <StatCard icon={FileText} label="Published Posts" value={v(stats?.total_posts)} color="blue" />
          <StatCard icon={File}     label="Published Pages" value={v(stats?.published_pages)} color="green" />
          <StatCard icon={Image}    label="Media Files"     value={v(stats?.total_media)} color="purple" />
          <StatCard icon={Users}    label="Users"           value={v(stats?.total_users)} color="orange" />
          <StatCard icon={FileText} label="Draft Posts"     value={v(stats?.draft_posts)} color="yellow" />
          <StatCard icon={File}     label="Draft Pages"     value={v(stats?.draft_pages)} color="gray" />
        </div>
      </div>

      {/* Post type breakdown */}
      <div>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
          Posts by type
        </h2>
        <div className="grid grid-cols-3 gap-4">
          <StatCard icon={BookOpen}  label="Blog Posts" value={v(stats?.published_posts?.blog)}  color="blue" />
          <StatCard icon={Newspaper} label="News"       value={v(stats?.published_posts?.news)}  color="green" />
          <StatCard icon={Calendar}  label="Events"     value={v(stats?.published_posts?.event)} color="orange" />
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
          Quick actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/posts/new"
            className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
          >
            + New Post
          </Link>
          <Link
            to="/admin/pages/new"
            className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 shadow-sm transition-colors hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-300 focus:ring-offset-2"
          >
            + New Page
          </Link>
          <Link
            to="/admin/media"
            className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 shadow-sm transition-colors hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-300 focus:ring-offset-2"
          >
            Upload Media
          </Link>
        </div>
      </div>
    </div>
  )
}
