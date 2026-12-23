import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/store/authStore'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'

// Layouts
const AdminLayout = lazy(() => import('@/layouts/AdminLayout'))
import PublicLayout from '@/layouts/PublicLayout'

// Auth pages
const LoginPage = lazy(() => import('@/features/auth/components/LoginPage'))
const RegisterPage = lazy(() => import('@/features/auth/components/RegisterPage'))

// Admin pages
const DashboardPage = lazy(() => import('@/features/dashboard/components/DashboardPage'))
const PostsListPage = lazy(() => import('@/features/posts/components/PostsListPage'))
const PostEditorPage = lazy(() => import('@/features/posts/components/PostEditorPage'))
const PagesListPage = lazy(() => import('@/features/pages/components/PagesListPage'))
const PageEditorPage = lazy(() => import('@/features/pages/components/PageEditorPage'))
const MediaLibraryPage = lazy(() => import('@/features/media/components/MediaLibraryPage'))
const UsersPage = lazy(() => import('@/features/users/components/UsersPage'))
const CategoriesPage = lazy(() => import('@/features/taxonomy/components/CategoriesPage'))
const TagsPage = lazy(() => import('@/features/taxonomy/components/TagsPage'))
const SettingsPage = lazy(() => import('@/features/settings/components/SettingsPage'))
const HomepagePage = lazy(() => import('@/features/homepage/components/HomepagePage'))
const MenusPage = lazy(() => import('@/features/menus/components/MenusPage'))
const FaqsPage = lazy(() => import('@/features/faqs/components/FaqsPage'))
const DemoRequestsPage = lazy(() => import('@/features/demo-requests/components/DemoRequestsPage'))
const AdminVersionsPage = lazy(() => import('@/features/docs/components/AdminVersionsPage'))
const AdminDocsPage = lazy(() => import('@/features/docs/components/AdminDocsPage'))

// Public pages
const HomePage = lazy(() => import('@/features/posts/components/HomePage'))
const PublicPostListingPage = lazy(() => import('@/features/posts/components/PublicPostListingPage'))
const PostDetailPage = lazy(() => import('@/features/posts/components/PostDetailPage'))
const PageDetailPage = lazy(() => import('@/features/pages/components/PageDetailPage'))
const CategoryArchivePage = lazy(() => import('@/features/taxonomy/components/CategoryArchivePage'))
const TagArchivePage = lazy(() => import('@/features/taxonomy/components/TagArchivePage'))
import ReleasesPage from '@/features/docs/components/ReleasesPage'
import DocsHubPage from '@/features/docs/components/DocsHubPage'
import DocsReaderPage from '@/features/docs/components/DocsReaderPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />
  return <>{children}</>
}

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  )
}

function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-5 text-center">
      <h1 className="text-4xl font-bold text-slate-900 mb-2">404</h1>
      <p className="text-sm text-slate-600 mb-6">{t('common.notFoundDesc')}</p>
      <Link
        to="/"
        className="inline-flex items-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        {t('common.backHome')}
      </Link>
    </div>
  )
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Auth routes */}
        <Route path="/admin/login" element={<LoginPage />} />
        <Route path="/admin/register" element={<RegisterPage />} />

        {/* Admin routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="posts" element={<PostsListPage />} />
          <Route path="posts/new" element={<PostEditorPage />} />
          <Route path="posts/:id/edit" element={<PostEditorPage />} />
          <Route path="pages" element={<PagesListPage />} />
          <Route path="pages/new" element={<PageEditorPage />} />
          <Route path="pages/:id/edit" element={<PageEditorPage />} />
          <Route path="faqs" element={<FaqsPage />} />
          <Route path="demo-requests" element={<DemoRequestsPage />} />
          <Route path="versions" element={<AdminVersionsPage />} />
          <Route path="docs" element={<AdminDocsPage />} />
          <Route path="media" element={<MediaLibraryPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="tags" element={<TagsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="homepage" element={<HomepagePage />} />
          <Route path="menus" element={<MenusPage />} />
        </Route>

        {/* Public routes */}
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="blog" element={<PublicPostListingPage type="blog" />} />
          <Route path="blog/:slug" element={<PostDetailPage type="blog" />} />
          <Route path="news" element={<PublicPostListingPage type="news" />} />
          <Route path="news/:slug" element={<PostDetailPage type="news" />} />
          <Route path="events" element={<PublicPostListingPage type="event" />} />
          <Route path="events/:slug" element={<PostDetailPage type="event" />} />
          <Route path="category/:slug" element={<CategoryArchivePage />} />
          <Route path="tag/:slug" element={<TagArchivePage />} />
          <Route path="page/:slug" element={<PageDetailPage />} />
          <Route path="releases" element={<ReleasesPage />} />
          <Route path="docs" element={<DocsHubPage />} />
          <Route path="docs/:version" element={<DocsHubPage />} />
          <Route path="docs/:version/:guide" element={<DocsReaderPage />} />
          <Route path="docs/:version/:guide/:chapter" element={<DocsReaderPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
