'use client'

import { type LocaleDirection, type LocaleTextMap } from '@it-support/shared'
import { useTranslations } from 'next-intl'
import { GettingStartedBlockList, type PreviewBlock } from './GettingStartedBlockList'

export function GettingStartedPreview({
  names,
  blocks,
  locale,
  direction,
  onMediaWidthChange,
}: {
  names: LocaleTextMap
  blocks: PreviewBlock[]
  locale: string
  direction: LocaleDirection
  onMediaWidthChange: (key: string, mediaWidth: number) => void
}) {
  const t = useTranslations('nav')
  const title = names[locale]?.trim() ?? ''
  const hasContent = Boolean(title) || blocks.length > 0

  return (
    <section className="app-block-builder-view" dir={direction}>
      <p className="app-block-builder-label">{t('blockPreview')}</p>
      {title ? <h2 className="app-block-preview-title">{title}</h2> : null}
      {hasContent ? (
        <GettingStartedBlockList
          blocks={blocks}
          locale={locale}
          fallback={false}
          onMediaWidthChange={onMediaWidthChange}
        />
      ) : (
        <p className="app-muted">{t('blockPreviewEmpty')}</p>
      )}
    </section>
  )
}
