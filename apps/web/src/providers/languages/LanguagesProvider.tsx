'use client'

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Language } from '@aumet-help/shared'
import { languagesController } from '@/controllers/languages'

interface LanguagesContextValue {
  languages: Language[]
  setEnabledLanguages: (languages: Language[]) => void
}

const LanguagesContext = createContext<LanguagesContextValue>({
  languages: [],
  setEnabledLanguages: () => undefined,
})

export function LanguagesProvider({
  languages: initial,
  children,
}: {
  languages: Language[]
  children: ReactNode
}) {
  const [languages, setLanguages] = useState(initial)

  useEffect(() => {
    setLanguages(initial)
    languagesController.rememberEnabled(initial)
  }, [initial])

  const value = useMemo(
    () => ({
      languages,
      setEnabledLanguages: (next: Language[]) => {
        setLanguages(next)
        languagesController.rememberEnabled(next)
      },
    }),
    [languages],
  )

  return <LanguagesContext.Provider value={value}>{children}</LanguagesContext.Provider>
}

export function useLanguages(): LanguagesContextValue {
  return useContext(LanguagesContext)
}
