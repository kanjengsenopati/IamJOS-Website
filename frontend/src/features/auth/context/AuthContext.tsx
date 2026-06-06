import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import type { User } from '@/shared/types'

/**
 * AuthContext - Centralized authentication state management
 * 
 * Provides:
 * - User authentication state
 * - JWT token management with expiry
 * - localStorage persistence
 * - Login/logout functionality
 * 
 * This satisfies the AuthContext requirement for task 2.3
 */

export interface AuthContextType {
  // State
  user: User | null
  token: string | null
  expiresAt: number | null
  isAuthenticated: boolean
  isLoading: boolean
  
  // Actions
  login: (token: string, user: User, expiresIn?: number) => void
  logout: () => void
  setUser: (user: User) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

// Token helpers for localStorage management
const tokenStorage = {
  get: () => localStorage.getItem('cms_token'),
  set: (token: string) => localStorage.setItem('cms_token', token),
  remove: () => localStorage.removeItem('cms_token'),
  getExpiry: (): number | null => {
    const raw = localStorage.getItem('cms_token_expiry')
    return raw ? Number(raw) : null
  },
  setExpiry: (expiresAt: number) => localStorage.setItem('cms_token_expiry', String(expiresAt)),
  removeExpiry: () => localStorage.removeItem('cms_token_expiry'),
}

const userStorage = {
  get: (): User | null => {
    try {
      const raw = localStorage.getItem('cms_user')
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  },
  set: (user: User) => localStorage.setItem('cms_user', JSON.stringify(user)),
  remove: () => localStorage.removeItem('cms_user'),
}

export function AuthContextProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(() => userStorage.get())
  const [token, setToken] = useState<string | null>(() => tokenStorage.get())
  const [expiresAt, setExpiresAt] = useState<number | null>(() => tokenStorage.getExpiry())
  const [isLoading, setIsLoading] = useState(false)

  // Check expiry: treat as unauthenticated if token has expired
  const isTokenExpired = expiresAt !== null && expiresAt < Date.now()
  const isAuthenticated = !!token && !!user && !isTokenExpired

  const logout = useCallback(() => {
    tokenStorage.remove()
    tokenStorage.removeExpiry()
    userStorage.remove()
    setToken(null)
    setUserState(null)
    setExpiresAt(null)
  }, [])

  const login = useCallback((newToken: string, newUser: User, expiresIn?: number) => {
    const newExpiresAt = expiresIn != null ? Date.now() + expiresIn * 1000 : null
    tokenStorage.set(newToken)
    userStorage.set(newUser)
    if (newExpiresAt !== null) {
      tokenStorage.setExpiry(newExpiresAt)
    } else {
      tokenStorage.removeExpiry()
    }
    setToken(newToken)
    setUserState(newUser)
    setExpiresAt(newExpiresAt)
  }, [])

  const setUser = useCallback((updatedUser: User) => {
    userStorage.set(updatedUser)
    setUserState(updatedUser)
  }, [])

  // On mount: auto-logout if token is expired
  useEffect(() => {
    if (token && isTokenExpired) {
      logout()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Sync state if localStorage changes (multi-tab support)
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'cms_token' && !e.newValue) {
        logout()
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [logout])

  const contextValue: AuthContextType = {
    user,
    token,
    expiresAt,
    isAuthenticated,
    isLoading,
    login,
    logout,
    setUser,
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthContext must be used within AuthContextProvider')
  }
  return context
}

// Export the context for testing purposes
export { AuthContext }