'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { AuthRole } from '@/config/access'

interface AuthContextValue {
  role: AuthRole | null
  isAdmin: boolean
}

const AuthContext = createContext<AuthContextValue>({ role: null, isAdmin: false })

export function AuthProvider({
  role,
  children,
}: {
  role: AuthRole | null
  children: ReactNode
}) {
  return (
    <AuthContext.Provider value={{ role, isAdmin: role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext)
}
