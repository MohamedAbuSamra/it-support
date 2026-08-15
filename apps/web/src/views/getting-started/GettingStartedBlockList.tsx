'use client'

import { useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { ImageIcon, Video } from 'lucide-react'
import { useTranslations } from 'next-intl'
import {
  localizedText,
  parseMediaWidth,
  type ContentBlockKind,
  type ContentBlockWrite,
} from '@aumet-help/shared'
import { resolveMediaSrc } from '@/utils/media'
import { MediaSizeControl } from './MediaSizeControl'

export type PreviewBlock = ContentBlockWrite & { id?: number; key?: string }

const mediaIcons = {
  image: ImageIcon,
  video: Video,
} as const

export function GettingStartedBlockList({
  blocks,
  locale,
  fallback = true,
  onMediaWidthChange,
}: {
  blocks: PreviewBlock[]
  locale: string
  fallback?: boolean
  onMediaWidthChange?: (key: string, mediaWidth: number) => void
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
              blockKey={key}
              kind={block.kind}
              src={mediaSrc}
              label={mediaLabel[block.kind]}
              width={parseMediaWidth(block.mediaWidth)}
              onWidthChange={onMediaWidthChange}
            />
          )
        }
        return null
      })}
    </div>
  )
}

function MediaPreview({
  blockKey,
  kind,
  src,
  label,
  width,
  onWidthChange,
}: {
  blockKey: string
  kind: Extract<ContentBlockKind, 'image' | 'video'>
  src: string
  label: string
  width: number
  onWidthChange?: (key: string, mediaWidth: number) => void
}) {
  const t = useTranslations('nav')
  const frameRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{
    startX: number
    startWidth: number
    parentWidth: number
    rtl: boolean
  } | null>(null)
  const Icon = mediaIcons[kind]
  const editable = Boolean(onWidthChange)

  const onResizePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!onWidthChange || event.button !== 0) return
    const frame = frameRef.current
    const parent = frame?.parentElement
    if (!frame || !parent) return
    event.preventDefault()
    event.stopPropagation()
    dragRef.current = {
      startX: event.clientX,
      startWidth: width,
      parentWidth: parent.getBoundingClientRect().width,
      rtl: getComputedStyle(frame).direction === 'rtl',
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    document.documentElement.classList.add('app-block-resizing')
  }

  const onResizePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag || !onWidthChange) return
    const delta = event.clientX - drag.startX
    const signed = drag.rtl ? -delta : delta
    const next = parseMediaWidth(drag.startWidth + (signed / drag.parentWidth) * 100)
    onWidthChange(blockKey, next)
  }

  const onResizePointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    dragRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    document.documentElement.classList.remove('app-block-resizing')
  }

  return (
    <figure className="app-block-media-figure">
      <div
        ref={frameRef}
        className="app-block-media-frame"
        style={{ width: `${width}%` }}
        data-editable={editable ? 'true' : undefined}
      >
        {kind === 'image' && src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="app-block-media" />
        ) : null}
        {kind === 'video' && src ? (
          <video className="app-block-media" src={src} controls playsInline />
        ) : null}
        {!src ? (
          <div className="app-block-media-slot">
            <Icon className="h-8 w-8" aria-hidden />
            <p className="text-sm">{label}</p>
          </div>
        ) : null}
        {editable ? (
          <button
            type="button"
            className="app-block-media-resize"
            aria-label={t('resizeMedia')}
            onPointerDown={onResizePointerDown}
            onPointerMove={onResizePointerMove}
            onPointerUp={onResizePointerUp}
            onPointerCancel={onResizePointerUp}
          />
        ) : null}
      </div>
      {editable ? (
        <MediaSizeControl value={width} onChange={(next) => onWidthChange?.(blockKey, next)} />
      ) : null}
    </figure>
  )
}
