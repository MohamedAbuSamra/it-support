'use client'

import { useState, type ReactNode } from 'react'
import type { Language } from '@aumet-help/shared'
import { AppNavbar } from '@/components/default/AppNavbar'
import { AppSidebar } from '@/components/default/AppSidebar'

export function AppShell({
  children,
  languages,
}: {
  children: ReactNode
  languages: Language[]
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className="app-shell">
      <AppSidebar open={open} onClose={() => setOpen(false)} />
      <div className="app-shell-column">
        <AppNavbar onMenuClick={() => setOpen(true)} languages={languages} />
        <main className="app-main">
          <div className="app-main-inner">{children}</div>
        </main>
      </div>
    </div>
  )
}
