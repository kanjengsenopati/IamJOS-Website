import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'

// Layouts
const AdminLayout = lazy(() => import('@/layouts/AdminLayout'))
const PublicLayout = lazy(() => import('@/layouts/PublicLayout'))

// Auth pages
const LoginPage = lazy(() => import('@/features/auth/components/LoginPage'))
const RegisterPage = lazy(() => import('@/features/auth/components/RegisterPage'))
const AuthTest = lazy(() => import('@/features/auth/components/AuthTest'))

// Admin pages
const DashboardPage = lazy(() => import('@/features/dashboard/components/DashboardPage'))
const PostsListPage = lazy(() => import('@/features/posts/components/PostsListPage'))
const PostEditorPage = lazy(() => import('@/features/posts/components/PostEditorPage'))
const PagesListPage = lazy(() => import('@/features/pages/components/PagesListPage'))
const PageEditorPage = lazy(() => import('@/features/pages/components/PageEditorPage'))
const MediaLibraryPage = lazy(() => import('@/features/media/components/MediaLibraryPage'))
const UsersPage = lazy(() => import('@/features/users/components/UsersPage'))
const UserManagementTest = lazy(() => import('@/features/users/components/UserManagementTest'))
const CategoriesPage = lazy(() => import('@/features/taxonomy/components/CategoriesPage'))
const TagsPage = lazy(() => import('@/features/taxonomy/components/TagsPage'))
const SettingsPage = lazy(() => import('@/features/settings/components/SettingsPage'))
const HomepagePage = lazy(() => import('@/features/homepage/components/HomepagePage'))
const MenusPage = lazy(() => import('@/features/menus/components/MenusPage'))
const MenuManagementTest = lazy(() => import('@/features/menus/components/MenuManagementTest'))

// Public pages
const HomePage = lazy(() => import('@/features/posts/components/HomePage'))
const PostDetailPage = lazy(() => import('@/features/posts/components/PostDetailPage'))
const PageDetailPage = lazy(() => import('@/features/pages/components/PageDetailPage'))
const CategoryArchivePage = lazy(() => import('@/features/taxonomy/components/CategoryArchivePage'))
const TagArchivePage = lazy(() => import('@/features/taxonomy/components/TagArchivePage'))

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

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Auth routes */}
        <Route path="/admin/login" element={<LoginPage />} />
        <Route path="/admin/register" element={<RegisterPage />} />
        <Route path="/admin/auth-test" element={<AuthTest />} />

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
          <Route path="media" element={<MediaLibraryPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="users/test" element={<UserManagementTest />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="tags" element={<TagsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="homepage" element={<HomepagePage />} />
          <Route path="menus" element={<MenusPage />} />
          <Route path="menus/test" element={<MenuManagementTest />} />
        </Route>

        {/* Public routes */}
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="category/:slug" element={<CategoryArchivePage />} />
          <Route path="tag/:slug" element={<TagArchivePage />} />
          <Route path=":slug" element={<PostDetailPage />} />
          <Route path="page/:slug" element={<PageDetailPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
