'use client'

import { ImageIcon, Video } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { localizedText, type ContentBlockKind, type ContentBlockWrite } from '@aumet-help/shared'
import { resolveMediaSrc } from '@/utils/media'

export type PreviewBlock = ContentBlockWrite & { id?: number; key?: string }

const mediaIcons = {
  image: ImageIcon,
  video: Video,
} as const

export function GettingStartedBlockList({
  blocks,
  locale,
  fallback = true,
}: {
  blocks: PreviewBlock[]
  locale: string
  fallback?: boolean
}) {
  const t = useTranslations('nav')
  let stepNumber = 0

  const copy = (map: PreviewBlock['titles'] | PreviewBlock['body']) =>
    fallback ? localizedText(map, locale) : (map[locale]?.trim() ?? '')

  const mediaLabel: Record<'image' | 'video', string> = {
    image: t('addBlockImage'),
    video: t('addBlockVideo'),
  }

  return (
    <div className="app-block-read">
      {blocks.map((block, index) => {
        if (block.kind === 'step') stepNumber += 1
        const title = copy(block.titles)
        const body = copy(block.body)
        const mediaSrc = block.mediaUrl ? resolveMediaSrc(block.mediaUrl) : ''
        const key = block.key ?? (block.id != null ? String(block.id) : `block-${index}`)

        if (block.kind === 'text') {
          return body ? (
            <p key={key} className="app-prose-body">
              {body}
            </p>
          ) : null
        }
        if (block.kind === 'step') {
          return (
            <section key={key} className="app-step">
              <p className="app-step-index">
                {stepNumber}. {title}
              </p>
              {body ? <p className="app-prose-body">{body}</p> : null}
            </section>
          )
        }
        if (block.kind === 'image' || block.kind === 'video') {
          return (
            <MediaPreview
              key={key}
              kind={block.kind}
              src={mediaSrc}
              label={mediaLabel[block.kind]}
            />
          )
        }
        return null
      })}
    </div>
  )
}

function MediaPreview({
  kind,
  src,
  label,
}: {
  kind: Extract<ContentBlockKind, 'image' | 'video'>
  src: string
  label: string
}) {
  if (kind === 'image' && src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="" className="app-block-media" />
    )
  }
  if (kind === 'video' && src) {
    return <video className="app-block-media" src={src} controls playsInline />
  }

  const Icon = mediaIcons[kind]
  return (
    <div className="app-block-media-slot">
      <Icon className="h-8 w-8" aria-hidden />
      <p className="text-sm">{label}</p>
    </div>
  )
}
