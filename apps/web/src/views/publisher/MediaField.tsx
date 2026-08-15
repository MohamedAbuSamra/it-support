'use client'

import { ImagePlus } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { useTranslations } from 'next-intl'
import type { UploadKind } from '@aumet-help/shared'
import { ApiError } from '@/models/shared'
import { uploadMedia } from '@/models/uploads'
import { BaseButton, BaseField, BaseInput } from '@/components/base'
import { resolveMediaSrc } from '@/utils/media'

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function isMediaPath(value: string): boolean {
  return value.startsWith('/v1/media/')
}

export function MediaField({
  name,
  label,
  kind,
  appSlug,
  featureSlug,
  required = true,
  value,
  onChange,
}: {
  name: string
  label: string
  kind: UploadKind
  /** App access slug — required for S3 path aumet-help/{appSlug}/image|video */
  appSlug: string
  /** Optional feature scope for later: …/features/{featureSlug}/… */
  featureSlug?: string
  required?: boolean
  value: string
  onChange: (url: string) => void
}) {
  const t = useTranslations('admin')
  const fileId = useId()
  const urlId = useId()
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [urlDraft, setUrlDraft] = useState(value)
  const [localPreview, setLocalPreview] = useState<string | null>(null)
  const canUploadFile = Boolean(appSlug.trim())

  useEffect(() => {
    setUrlDraft(value)
  }, [value])

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview)
    }
  }, [localPreview])

  async function onFileChange(file: File | null) {
    if (!file) return
    if (!canUploadFile) {
      setError(t('uploadNeedAppSlug'))
      return
    }
    setError('')
    if (localPreview) URL.revokeObjectURL(localPreview)
    const preview = URL.createObjectURL(file)
    setLocalPreview(preview)
    setUploading(true)
    try {
      const uploaded = await uploadMedia(file, {
        kind,
        appSlug: appSlug.trim(),
        featureSlug: featureSlug?.trim() || undefined,
      })
      onChange(uploaded.url)
      setUrlDraft(uploaded.url)
      URL.revokeObjectURL(preview)
      setLocalPreview(null)
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('uploadFailed'))
    } finally {
      setUploading(false)
    }
  }

  function applyUrl() {
    const next = urlDraft.trim()
    if (!next) {
      onChange('')
      setError('')
      return
    }
    if (!isHttpUrl(next) && !isMediaPath(next)) {
      setError(t('invalidMediaUrl'))
      return
    }
    setError('')
    if (localPreview) URL.revokeObjectURL(localPreview)
    setLocalPreview(null)
    onChange(next)
  }

  const accept =
    kind === 'image'
      ? 'image/jpeg,image/png,image/webp,image/gif'
      : 'video/mp4,video/webm,video/quicktime'

  const previewSrc =
    kind === 'image' ? localPreview || (value ? resolveMediaSrc(value) : '') : ''

  const filePicker = (
    <>
      <BaseButton type="button" variant="outline" size="sm" asChild>
        <label
          htmlFor={fileId}
          className={
            uploading || !canUploadFile ? 'pointer-events-none opacity-50' : 'cursor-pointer'
          }
        >
          {t('chooseFile')}
        </label>
      </BaseButton>
      <input
        id={fileId}
        type="file"
        accept={accept}
        disabled={uploading || !canUploadFile}
        className="sr-only"
        onChange={(event) => {
          void onFileChange(event.target.files?.[0] ?? null)
          event.target.value = ''
        }}
      />
      {uploading ? (
        <BaseButton type="button" variant="outline" size="sm" disabled loading>
          {t('uploading')}
        </BaseButton>
      ) : null}
    </>
  )

  return (
    <BaseField htmlFor={urlId} label={label}>
      <input type="hidden" name={name} value={value} required={required} />
      <div className="space-y-3">
        {kind === 'image' ? (
          <div className="app-media-row">
            <div className="app-media-thumb" aria-hidden={!previewSrc}>
              {previewSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewSrc} alt="" className="app-media-thumb-img" />
              ) : (
                <div className="app-media-thumb-empty">
                  <ImagePlus className="h-5 w-5" aria-hidden />
                </div>
              )}
            </div>
            <div className="app-media-controls">
              <div className="flex flex-wrap items-center gap-2">{filePicker}</div>
              <p className="app-media-hint">
                {!canUploadFile ? t('uploadNeedAppSlug') : t('uploadImageHintShort')}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">{filePicker}</div>
        )}

        {value && kind === 'video' ? (
          <p className="truncate font-mono text-xs text-muted-foreground">{value}</p>
        ) : null}

        <BaseInput
          id={urlId}
          type="url"
          value={urlDraft}
          placeholder={t('mediaUrlPlaceholder')}
          onChange={(event) => setUrlDraft(event.target.value)}
          onBlur={applyUrl}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              applyUrl()
            }
          }}
        />
      </div>
      {error ? <p className="mt-1.5 text-xs text-destructive">{error}</p> : null}
      {kind === 'video' ? (
        <p className="mt-1.5 text-xs text-muted-foreground">
          {!canUploadFile ? t('uploadNeedAppSlug') : t('uploadVideoHint')}
        </p>
      ) : null}
    </BaseField>
  )
}

/** Logo / photo helper — file or URL. */
export function ImageUploadField(
  props: Omit<Parameters<typeof MediaField>[0], 'kind'>,
) {
  return <MediaField {...props} kind="image" />
}
