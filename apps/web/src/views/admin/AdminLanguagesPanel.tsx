'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import type { Language } from '@aumet-help/shared'
import { languagesController } from '@/controllers/languages'
import { ApiError } from '@/models/shared'
import { useLanguages } from '@/providers/languages'
import {
  BaseBadge,
  BaseButton,
  BaseCard,
  BaseCardContent,
  BaseCardHeader,
  BaseCardTitle,
  BasePanelRow,
} from '@/components/base'
import { cn } from '@/utils/cn'

const languageChipClass = [
  { match: 'en', chip: 'app-spot-chip-sky' },
  { match: 'ar', chip: 'app-spot-chip-emerald' },
  { match: 'fr', chip: 'app-spot-chip-violet' },
] as const

function chipClassForCode(code: string): string {
  return languageChipClass.find((item) => item.match === code)?.chip ?? 'app-spot-chip-amber'
}

export function AdminLanguagesPanel() {
  const t = useTranslations('admin')
  const { setEnabledLanguages } = useLanguages()
  const [languages, setLanguages] = useState<Language[]>([])
  const [error, setError] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<number | null>(null)

  useEffect(() => {
    void (async () => {
      try {
        const page = await languagesController.listAll()
        setLanguages(page.data)
        setError(null)
      } catch {
        setError(t('loadFailed'))
      }
    })()
  }, [t])

  const onToggle = async (language: Language) => {
    setSavingId(language.id)
    setError(null)
    try {
      const updated = await languagesController.setEnabled(language.id, {
        enabled: !language.enabled,
      })
      const next = languages.map((item) => (item.id === updated.id ? updated : item))
      setLanguages(next)
      setEnabledLanguages(languagesController.enabledForUi(next))
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('saveFailed'))
    } finally {
      setSavingId(null)
    }
  }

  return (
    <BaseCard>
      <BaseCardHeader>
        <BaseCardTitle>{t('languages')}</BaseCardTitle>
        <p className="app-muted">{t('languagesHint')}</p>
      </BaseCardHeader>
      <BaseCardContent className="space-y-3">
        {error ? <p className="app-error">{error}</p> : null}
        <ul className="space-y-2">
          {languages.map((language) => (
            <BasePanelRow key={language.id} className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className={cn('app-spot-chip uppercase', chipClassForCode(language.code))}>
                  {language.code}
                </span>
                <div className="min-w-0">
                  <div className="font-medium">{language.label}</div>
                  <div className="app-muted">{language.direction}</div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <BaseButton
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-auto p-0 hover:bg-transparent"
                  loading={savingId === language.id}
                  onClick={() => void onToggle(language)}
                  aria-pressed={language.enabled}
                >
                  <BaseBadge variant={language.enabled ? 'success' : 'muted'}>
                    {language.enabled ? t('languageOn') : t('languageOff')}
                  </BaseBadge>
                </BaseButton>
              </div>
            </BasePanelRow>
          ))}
        </ul>
      </BaseCardContent>
    </BaseCard>
  )
}
