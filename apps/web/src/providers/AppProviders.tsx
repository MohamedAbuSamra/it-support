'use client'

import type { ReactNode } from 'react'
import type { Language } from '@aumet-help/shared'
import { AuthProvider } from '@/providers/AuthProvider'
import type { AuthRole } from '@/config/access'
import { AppShell } from '@/components/default/AppShell'

export function AppProviders({
  role,
  languages,
  children,
}: {
  role: AuthRole | null
  languages: Language[]
  children: ReactNode
}) {
  return (
    <AuthProvider role={role}>
      <AppShell languages={languages}>{children}</AppShell>
    </AuthProvider>
  )
}
