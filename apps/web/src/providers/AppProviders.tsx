'use client'

import type { ReactNode } from 'react'
import { AuthProvider } from '@/providers/AuthProvider'
import type { AuthRole } from '@/config/access'
import { AppShell } from '@/components/default/AppShell'

export function AppProviders({
  role,
  children,
}: {
  role: AuthRole | null
  children: ReactNode
}) {
  return (
    <AuthProvider role={role}>
      <AppShell>{children}</AppShell>
    </AuthProvider>
  )
}
