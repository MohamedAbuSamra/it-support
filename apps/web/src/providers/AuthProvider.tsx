'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { AuthRole } from '@/config/access'

interface AuthContextValue {
  role: AuthRole | null
  isAdmin: boolean
  isPublisher: boolean
}

const AuthContext = createContext<AuthContextValue>({
  role: null,
  isAdmin: false,
  isPublisher: false,
})

export function AuthProvider({
  role,
  children,
}: {
  role: AuthRole | null
  children: ReactNode
}) {
  const isPublisher = role === 'admin' || role === 'content'
  return (
    <AuthContext.Provider value={{ role, isAdmin: role === 'admin', isPublisher }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext)
}
