'use client'

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { themeController, type ThemeMode } from '@/controllers/theme'

interface ThemeContextValue {
  mode: ThemeMode
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'light',
  toggleTheme: () => undefined,
})

function readDomTheme(): ThemeMode {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const storedRef = useRef<ThemeMode | null>(null)
  const [mode, setMode] = useState<ThemeMode>(readDomTheme)

  const apply = useCallback((next: ThemeMode) => {
    themeController.apply(next)
    setMode(next)
  }, [])

  useLayoutEffect(() => {
    storedRef.current = themeController.read()
    apply(themeController.resolve(storedRef.current))

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onSystemChange = () => {
      if (storedRef.current) return
      apply(themeController.system())
    }
    media.addEventListener('change', onSystemChange)
    return () => media.removeEventListener('change', onSystemChange)
  }, [apply])

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = document.documentElement.classList.contains('dark') ? 'light' : 'dark'
    storedRef.current = next
    themeController.write(next)
    apply(next)
  }, [apply])

  const value = useMemo(() => ({ mode, toggleTheme }), [mode, toggleTheme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext)
}
