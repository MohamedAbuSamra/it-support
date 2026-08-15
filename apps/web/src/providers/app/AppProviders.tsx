'use client'

import type { ReactNode } from 'react'
import type { Language } from '@aumet-help/shared'
import { AuthProvider } from '@/providers/auth'
import { LanguagesProvider } from '@/providers/languages'
import { ThemeProvider } from '@/providers/theme'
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
      <LanguagesProvider languages={languages}>
        <ThemeProvider>
          <AppShell>{children}</AppShell>
        </ThemeProvider>
      </LanguagesProvider>
    </AuthProvider>
  )
}
