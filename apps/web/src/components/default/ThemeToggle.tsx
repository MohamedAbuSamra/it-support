'use client'

import { Moon, Sun } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { BaseButton } from '@/components/base'
import { useTheme } from '@/providers/theme'

export function ThemeToggle() {
  const t = useTranslations('nav')
  const { toggleTheme } = useTheme()

  return (
    <BaseButton
      type="button"
      variant="outline"
      size="icon"
      className="app-theme-toggle"
      onClick={toggleTheme}
      aria-label={t('themeToggle')}
    >
      <Sun className="hidden dark:block" aria-hidden />
      <Moon className="dark:hidden" aria-hidden />
    </BaseButton>
  )
}
