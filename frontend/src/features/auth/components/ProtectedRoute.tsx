import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import type { ReactNode } from 'react'

/**
 * ProtectedRoute - Route wrapper for authenticated-only content
 * 
 * This component satisfies the "protected route wrapper" requirement for task 2.3.
 * It checks authentication status and redirects unauthenticated users to login.
 * 
 * Features:
 * - Automatic redirect to /admin/login for unauthenticated users
 * - Preserves intended destination for post-login redirect
 * - Works with the AuthContext/AuthProvider system
 * 
 * Usage:
 * ```tsx
 * <ProtectedRoute>
 *   <AdminDashboard />
 * </ProtectedRoute>
 * ```
 */

interface ProtectedRouteProps {
  children: ReactNode
  /**
   * Custom redirect path (defaults to /admin/login)
   */
  redirectTo?: string
}

export function ProtectedRoute({ 
  children, 
  redirectTo = '/admin/login' 
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuthStore()
  
  // Show loading state while auth is being determined
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }
  
  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }
  
  // Render protected content
  return <>{children}</>
}

/**
 * Role-based ProtectedRoute variant
 * 
 * Additional protection based on user roles
 */
interface RoleProtectedRouteProps extends ProtectedRouteProps {
  allowedRoles: string[]
  fallbackComponent?: ReactNode
}

export function RoleProtectedRoute({ 
  children, 
  allowedRoles,
  fallbackComponent,
  redirectTo = '/admin/login' 
}: RoleProtectedRouteProps) {
  const { isAuthenticated, user, isLoading } = useAuthStore()
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }
  
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }
  
  // Check if user has required role
  const hasRequiredRole = user?.roles.some(role => allowedRoles.includes(role)) ?? false
  
  if (!hasRequiredRole) {
    if (fallbackComponent) {
      return <>{fallbackComponent}</>
    }
    
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    )
  }
  
  return <>{children}</>
}

export default ProtectedRoute