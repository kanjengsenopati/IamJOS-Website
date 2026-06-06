import { createContext, useContext } from 'react'
import type { User } from '@/shared/types'

export interface AuthState {
  user: User | null
  token: string | null
  expiresAt: number | null
  isAuthenticated: boolean
  isLoading: boolean
}

export interface AuthContextType extends AuthState {
  login: (token: string, user: User, expiresIn?: number) => void
  logout: () => void
  setUser: (user: User) => void
}

export const AuthContext = createContext<AuthContextType | null>(null)

export function useAuthStore(): AuthContextType {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuthStore must be used within AuthProvider')
  return ctx
}

// Token helpers
export const tokenStorage = {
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

export const userStorage = {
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
