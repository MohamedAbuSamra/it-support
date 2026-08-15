'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import type { Language } from '@aumet-help/shared'
import { languagesController } from '@/controllers/languages.controller'
import { ApiError } from '@/models/http'
import {
  BaseButton,
  BaseCard,
  BaseCardContent,
  BaseCardHeader,
  BaseCardTitle,
  BasePanelRow,
} from '@/components/base'

export function AdminLanguagesPanel() {
  const t = useTranslations('admin')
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
      setLanguages((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      )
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
              <div className="min-w-0">
                <div className="font-medium">{language.label}</div>
                <div className="app-muted">
                  {language.code} · {language.direction}
                </div>
              </div>
              <BaseButton
                type="button"
                variant={language.enabled ? 'default' : 'secondary'}
                loading={savingId === language.id}
                onClick={() => void onToggle(language)}
              >
                {language.enabled ? t('languageOn') : t('languageOff')}
              </BaseButton>
            </BasePanelRow>
          ))}
        </ul>
      </BaseCardContent>
    </BaseCard>
  )
}
