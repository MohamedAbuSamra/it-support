'use client'

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import type { ContentBlockKind, ContentBlockWrite, LocaleDirection } from '@aumet-help/shared'
import { emptyContentBlock, parseMediaWidth } from '@aumet-help/shared'
import { GripVertical, Plus, Trash2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import {
  BaseButton,
  BaseDropdownMenu,
  BaseDropdownMenuContent,
  BaseDropdownMenuItem,
  BaseDropdownMenuTrigger,
  BaseField,
  BaseInput,
  BaseTextarea,
} from '@/components/base'
import { MediaField } from '@/views/publisher'
import { MediaSizeControl } from './MediaSizeControl'

type CanvasBlock = ContentBlockWrite & { key: string }

type BlockLabelKey = 'addBlockText' | 'addBlockStep' | 'addBlockImage' | 'addBlockVideo'

type DragState = {
  key: string
  from: number
  insertAt: number
  widthRem: number
  heightRem: number
  xRem: number
  yRem: number
}

const blockKindCopy: Record<ContentBlockKind, BlockLabelKey> = {
  text: 'addBlockText',
  step: 'addBlockStep',
  image: 'addBlockImage',
  video: 'addBlockVideo',
}

const addBlockKinds = (Object.keys(blockKindCopy) as ContentBlockKind[]).map((kind) => ({
  kind,
  labelKey: blockKindCopy[kind],
}))

function rootRem(): number {
  return Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
}

function nextKey(): string {
  return crypto.randomUUID()
}

function createCanvasBlock(kind: ContentBlockKind): CanvasBlock {
  return { key: nextKey(), ...emptyContentBlock(kind) }
}

function moveBlock(blocks: CanvasBlock[], from: number, to: number): CanvasBlock[] {
  if (from === to || from < 0 || to < 0 || from >= blocks.length || to >= blocks.length) {
    return blocks
  }
  const next = [...blocks]
  const [item] = next.splice(from, 1)
  if (!item) return blocks
  next.splice(to, 0, item)
  return next
}

function insertIndexAt(list: HTMLElement, blocks: CanvasBlock[], dragKey: string, clientY: number): number {
  const rest = blocks.filter((block) => block.key !== dragKey)
  for (let index = 0; index < rest.length; index += 1) {
    const item = rest[index]
    if (!item) continue
    const node = list.querySelector(`[data-block-key="${CSS.escape(item.key)}"]`)
    if (!(node instanceof HTMLElement)) continue
    const rect = node.getBoundingClientRect()
    if (clientY < rect.top + rect.height / 2) return index
  }
  return rest.length
}

function BlockOrderHandle({
  index,
  count,
  dragLabel,
  orderLabel,
  onDragStart,
  onCommit,
}: {
  index: number
  count: number
  dragLabel: string
  orderLabel: string
  onDragStart: (event: ReactPointerEvent<HTMLButtonElement>) => void
  onCommit: (nextIndex: number) => void
}) {
  const [draft, setDraft] = useState(String(index + 1))

  useEffect(() => {
    setDraft(String(index + 1))
  }, [index])

  const commit = () => {
    const parsed = Number.parseInt(draft, 10)
    if (!Number.isFinite(parsed)) {
      setDraft(String(index + 1))
      return
    }
    const nextIndex = Math.min(count, Math.max(1, parsed)) - 1
    setDraft(String(nextIndex + 1))
    if (nextIndex !== index) onCommit(nextIndex)
  }

  return (
    <div className="app-block-order-control" role="group" aria-label={orderLabel}>
      <button
        type="button"
        className="app-block-drag"
        aria-label={dragLabel}
        onPointerDown={onDragStart}
      >
        <GripVertical className="h-5 w-5" aria-hidden />
      </button>
      <BaseInput
        type="number"
        inputMode="numeric"
        min={1}
        max={count}
        className="app-block-order-input"
        value={draft}
        aria-label={orderLabel}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            commit()
            event.currentTarget.blur()
          }
        }}
      />
    </div>
  )
}

export function BlockCanvas({
  blocks,
  onChange,
  appSlug,
  locale,
  direction,
}: {
  blocks: CanvasBlock[]
  onChange: (next: CanvasBlock[]) => void
  appSlug: string
  locale: string
  direction: LocaleDirection
}) {
  const t = useTranslations('nav')
  const listRef = useRef<HTMLDivElement>(null)
  const blocksRef = useRef(blocks)
  const dragRef = useRef<DragState | null>(null)
  const pointerY = useRef(0)
  const [drag, setDrag] = useState<DragState | null>(null)
  blocksRef.current = blocks
  dragRef.current = drag

  const dragKey = drag?.key ?? ''

  useEffect(() => {
    if (!dragKey) return
    document.documentElement.classList.add('app-block-reordering')

    const onMove = (event: PointerEvent) => {
      const current = dragRef.current
      if (!current) return
      pointerY.current = event.clientY
      const rem = rootRem()
      const list = listRef.current
      const insertAt = list
        ? insertIndexAt(list, blocksRef.current, current.key, event.clientY)
        : current.insertAt
      const next = {
        ...current,
        insertAt,
        xRem: event.clientX / rem - 1.25,
        yRem: event.clientY / rem - 1.25,
      }
      dragRef.current = next
      setDrag(next)
    }

    const onUp = () => {
      const current = dragRef.current
      if (current) onChange(moveBlock(blocksRef.current, current.from, current.insertAt))
      dragRef.current = null
      setDrag(null)
    }

    const tick = () => {
      const scroller = listRef.current?.closest('.app-block-builder-edit')
      if (scroller instanceof HTMLElement) {
        const rect = scroller.getBoundingClientRect()
        const rem = rootRem()
        const zone = rem * 3.5
        const step = rem * 0.7
        if (pointerY.current < rect.top + zone) scroller.scrollTop -= step
        if (pointerY.current > rect.bottom - zone) scroller.scrollTop += step
      }
      frame = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    let frame = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      cancelAnimationFrame(frame)
      document.documentElement.classList.remove('app-block-reordering')
    }
  }, [dragKey, onChange])

  const patch = (key: string, next: Partial<ContentBlockWrite>) => {
    onChange(blocks.map((block) => (block.key === key ? { ...block, ...next } : block)))
  }

  const setLocaleField = (
    block: CanvasBlock,
    field: 'titles' | 'body',
    value: string,
  ) => {
    patch(block.key, { [field]: { ...block[field], [locale]: value } })
  }

  const onHandlePointerDown = (
    event: ReactPointerEvent<HTMLButtonElement>,
    key: string,
    index: number,
  ) => {
    if (event.button !== 0) return
    const article = event.currentTarget.closest('[data-block-key]')
    if (!(article instanceof HTMLElement)) return
    event.preventDefault()
    const rem = rootRem()
    const rect = article.getBoundingClientRect()
    pointerY.current = event.clientY
    const next: DragState = {
      key,
      from: index,
      insertAt: index,
      widthRem: rect.width / rem,
      heightRem: rect.height / rem,
      xRem: event.clientX / rem - 1.25,
      yRem: event.clientY / rem - 1.25,
    }
    dragRef.current = next
    setDrag(next)
  }

  const display = drag ? moveBlock(blocks, drag.from, drag.insertAt) : blocks
  const draggingBlock = drag ? blocks.find((block) => block.key === drag.key) : undefined

  return (
    <div className="app-block-canvas">
      <div className="app-block-toolbar">
        <BaseDropdownMenu>
          <BaseDropdownMenuTrigger asChild>
            <BaseButton type="button" variant="outline" size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" aria-hidden />
              {t('addBlock')}
            </BaseButton>
          </BaseDropdownMenuTrigger>
          <BaseDropdownMenuContent align="start">
            {addBlockKinds.map((item) => (
              <BaseDropdownMenuItem
                key={item.kind}
                onSelect={() => onChange([...blocks, createCanvasBlock(item.kind)])}
              >
                {t(item.labelKey)}
              </BaseDropdownMenuItem>
            ))}
          </BaseDropdownMenuContent>
        </BaseDropdownMenu>
      </div>
      {blocks.length === 0 ? <p className="app-muted">{t('blockCanvasEmpty')}</p> : null}
      <div ref={listRef} className="app-block-list">
        {display.map((block, index) => {
          const originalIndex = blocks.findIndex((item) => item.key === block.key)
          const stepNumber = display.slice(0, index + 1).filter((item) => item.kind === 'step').length
          if (drag && block.key === drag.key) {
            return (
              <div
                key={block.key}
                className="app-block-placeholder"
                style={{ height: `${drag.heightRem}rem` }}
                aria-hidden
              />
            )
          }
          return (
            <article key={block.key} className="app-block" data-block-key={block.key}>
              <div className="app-block-chrome">
                <BlockOrderHandle
                  index={originalIndex}
                  count={blocks.length}
                  dragLabel={t('dragBlock')}
                  orderLabel={t('blockOrder')}
                  onDragStart={(event) => onHandlePointerDown(event, block.key, originalIndex)}
                  onCommit={(nextIndex) => onChange(moveBlock(blocks, originalIndex, nextIndex))}
                />
                <p className="app-block-kind">
                  {block.kind === 'step'
                    ? `${t(blockKindCopy.step)} ${stepNumber}`
                    : t(blockKindCopy[block.kind])}
                </p>
                <BaseButton
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="app-block-remove"
                  aria-label={t('removeBlock')}
                  onClick={() => onChange(blocks.filter((item) => item.key !== block.key))}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </BaseButton>
              </div>
              {block.kind === 'text' ? (
                <BaseField htmlFor={`block-text-${block.key}`} label={t('blockText')}>
                  <BaseTextarea
                    id={`block-text-${block.key}`}
                    value={block.body[locale] ?? ''}
                    dir={direction}
                    rows={4}
                    onChange={(event) => setLocaleField(block, 'body', event.target.value)}
                  />
                </BaseField>
              ) : null}
              {block.kind === 'step' ? (
                <>
                  <BaseField htmlFor={`block-step-title-${block.key}`} label={t('blockStepTitle')}>
                    <BaseInput
                      id={`block-step-title-${block.key}`}
                      value={block.titles[locale] ?? ''}
                      dir={direction}
                      onChange={(event) => setLocaleField(block, 'titles', event.target.value)}
                    />
                  </BaseField>
                  <BaseField htmlFor={`block-step-body-${block.key}`} label={t('blockStepBody')}>
                    <BaseTextarea
                      id={`block-step-body-${block.key}`}
                      value={block.body[locale] ?? ''}
                      dir={direction}
                      rows={3}
                      onChange={(event) => setLocaleField(block, 'body', event.target.value)}
                    />
                  </BaseField>
                </>
              ) : null}
              {block.kind === 'image' || block.kind === 'video' ? (
                <>
                  <MediaField
                    name={`block-${block.kind}-${block.key}`}
                    label={t(blockKindCopy[block.kind])}
                    kind={block.kind}
                    appSlug={appSlug}
                    value={block.mediaUrl}
                    onChange={(mediaUrl) => patch(block.key, { mediaUrl })}
                  />
                  <BaseField label={t('blockMediaSize')}>
                    <MediaSizeControl
                      value={parseMediaWidth(block.mediaWidth)}
                      onChange={(mediaWidth) => patch(block.key, { mediaWidth })}
                    />
                  </BaseField>
                </>
              ) : null}
            </article>
          )
        })}
      </div>
      {drag && draggingBlock && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="app-block-ghost"
              style={{
                width: `${drag.widthRem}rem`,
                transform: `translate3d(${drag.xRem}rem, ${drag.yRem}rem, 0)`,
              }}
            >
              <GripVertical className="h-5 w-5 shrink-0" aria-hidden />
              <span className="tabular-nums text-sm font-medium">{drag.insertAt + 1}</span>
              <p className="min-w-0 truncate text-sm font-medium">
                {t(blockKindCopy[draggingBlock.kind])}
              </p>
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}

export type { CanvasBlock }
