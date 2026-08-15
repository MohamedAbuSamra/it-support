'use client'

import { contentBlockMediaWidthPresets } from '@aumet-help/shared'
import { useTranslations } from 'next-intl'
import { BaseButton } from '@/components/base'

const mediaSizeCopy = {
  25: 'blockMediaSizeS',
  50: 'blockMediaSizeM',
  75: 'blockMediaSizeL',
  100: 'blockMediaSizeFull',
} as const

export function MediaSizeControl({
  value,
  onChange,
}: {
  value: number
  onChange: (width: number) => void
}) {
  const t = useTranslations('nav')

  return (
    <div className="app-block-media-sizes" role="group" aria-label={t('blockMediaSize')}>
      {contentBlockMediaWidthPresets.map((width) => (
        <BaseButton
          key={width}
          type="button"
          size="sm"
          variant={value === width ? 'default' : 'outline'}
          className={value === width ? 'app-block-media-size-active' : 'app-block-media-size'}
          aria-pressed={value === width}
          onClick={() => onChange(width)}
        >
          {t(mediaSizeCopy[width])}
        </BaseButton>
      ))}
    </div>
  )
}
