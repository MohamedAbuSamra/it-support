'use client'

import { useId, useState } from 'react'
import { useTranslations } from 'next-intl'
import { ApiError } from '@/models/shared'
import { uploadImage } from '@/models/uploads'
import { BaseButton, BaseField, BaseInput } from '@/components/base'

export function ImageUploadField({
  name,
  label,
  required = true,
  value,
  onChange,
}: {
  name: string
  label: string
  required?: boolean
  value: string
  onChange: (url: string) => void
}) {
  const t = useTranslations('admin')
  const inputId = useId()
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function onFileChange(file: File | null) {
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const uploaded = await uploadImage(file)
      onChange(uploaded.url)
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('uploadFailed'))
    } finally {
      setUploading(false)
    }
  }

  return (
    <BaseField htmlFor={inputId} label={label}>
      <input type="hidden" name={name} value={value} required={required} />
      <div className="flex flex-wrap items-center gap-3">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-12 w-12 rounded-xl object-cover" />
        ) : null}
        <BaseInput
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          disabled={uploading}
          onChange={(event) => {
            void onFileChange(event.target.files?.[0] ?? null)
            event.target.value = ''
          }}
          className="max-w-full file:me-3"
        />
        {uploading ? (
          <BaseButton type="button" variant="outline" disabled loading>
            {t('uploading')}
          </BaseButton>
        ) : null}
      </div>
      {error ? <p className="mt-1.5 text-xs text-destructive">{error}</p> : null}
      {value ? (
        <p className="mt-1.5 truncate font-mono text-xs text-muted-foreground">{value}</p>
      ) : (
        <p className="mt-1.5 text-xs text-muted-foreground">{t('uploadLogoHint')}</p>
      )}
    </BaseField>
  )
}
