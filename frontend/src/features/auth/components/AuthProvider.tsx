import { useState, useCallback, useEffect, type ReactNode } from 'react'
import { AuthContext, tokenStorage, userStorage } from '@/store/authStore'
import type { User } from '@/shared/types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(() => userStorage.get())
  const [token, setToken] = useState<string | null>(() => tokenStorage.get())
  const [expiresAt, setExpiresAt] = useState<number | null>(() => tokenStorage.getExpiry())
  const [isLoading, _setIsLoading] = useState(false)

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

  // Sync state if localStorage changes (multi-tab)
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'cms_token' && !e.newValue) {
        logout()
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [logout])

  return (
    <AuthContext.Provider value={{ user, token, expiresAt, isAuthenticated, isLoading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}
