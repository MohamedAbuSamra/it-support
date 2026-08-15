'use client'

import type { ChangeEvent } from 'react'
import type { Language, LocaleTextMap } from '@aumet-help/shared'
import { Input as BaseInput } from '@/components/ui/input'
import { Textarea as BaseTextarea } from '@/components/ui/textarea'
import { BaseField } from './composites'

export function BaseLocaleTextFields({
  name,
  languages,
  value,
  onChange,
  primaryCode,
  onPrimaryChange,
  labelForLanguage,
  hint,
  requiredPrimary = true,
  control = 'input',
}: {
  name: string
  languages: Language[]
  value: LocaleTextMap
  onChange: (next: LocaleTextMap) => void
  primaryCode: string
  onPrimaryChange?: (value: string) => void
  labelForLanguage: (language: Language) => string
  hint?: string
  requiredPrimary?: boolean
  control?: 'input' | 'textarea'
}) {
  return (
    <div className="space-y-3">
      {languages.map((language) => {
        const fieldId = `${name}-${language.code}`
        const isPrimary = language.code === primaryCode
        const fieldProps = {
          id: fieldId,
          name: `${name}.${language.code}`,
          value: value[language.code] ?? '',
          dir: language.direction,
          required: requiredPrimary && isPrimary,
          onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            const nextValue = event.target.value
            onChange({ ...value, [language.code]: nextValue })
            if (isPrimary) onPrimaryChange?.(nextValue)
          },
        }
        return (
          <BaseField key={language.id} htmlFor={fieldId} label={labelForLanguage(language)}>
            {control === 'textarea' ? <BaseTextarea {...fieldProps} /> : <BaseInput {...fieldProps} />}
          </BaseField>
        )
      })}
      {hint ? <p className="app-muted">{hint}</p> : null}
    </div>
  )
}
