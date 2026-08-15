'use client'

import { useState, type ReactNode } from 'react'
import { AppNavbar } from '@/components/default/AppNavbar'
import { AppSidebar } from '@/components/default/AppSidebar'

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="app-shell">
      <AppSidebar open={open} onClose={() => setOpen(false)} />
      <div className="app-shell-column">
        <AppNavbar onMenuClick={() => setOpen(true)} />
        <main className="app-main">
          <div className="app-main-inner">{children}</div>
        </main>
      </div>
    </div>
  )
}
