'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'
import { canonicalLocaleText, type ReleaseNote, type Solution } from '@aumet-help/shared'
import {
  BaseButton,
  BaseDialog,
  BaseDialogContent,
  BaseDialogDescription,
  BaseDialogHeader,
  BaseDialogTitle,
  BaseField,
  BaseInput,
  BaseSelect,
  BaseSelectContent,
  BaseSelectItem,
  BaseSelectTrigger,
  BaseSelectValue,
  BaseTabs,
  BaseTabsList,
  BaseTabsTrigger,
} from '@/components/base'
import { releaseNotesController, solutionsController } from '@/controllers/shared'
import { ApiError } from '@/models/shared'
import { useLanguages } from '@/providers/languages'
import {
  BlockCanvas,
  GettingStartedPreview,
  type CanvasBlock,
} from '@/views/getting-started'

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function toDatetimeLocalValue(iso?: string | null): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function fromDatetimeLocalValue(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const date = new Date(trimmed)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString()
}

function toCanvasBlocks(note: ReleaseNote, locale: string): CanvasBlock[] {
  if (note.blocks.length > 0) {
    return note.blocks.map((block) => ({
      key: `block-${block.id}`,
      id: block.id,
      kind: block.kind,
      titles: { ...block.titles },
      body: { ...block.body },
      mediaUrl: block.mediaUrl,
      mediaWidth: block.mediaWidth,
    }))
  }
  if (!note.body.trim()) return []
  return [
    {
      key: 'legacy-body',
      kind: 'text',
      titles: {},
      body: { [locale]: note.body },
      mediaUrl: '',
      mediaWidth: 100,
    },
  ]
}

function blocksToPlainText(blocks: CanvasBlock[], locale: string): string {
  return blocks
    .map((block) => {
      const title = block.titles[locale]?.trim() || canonicalLocaleText(block.titles)
      const body = block.body[locale]?.trim() || canonicalLocaleText(block.body)
      return [title, body].filter(Boolean).join('\n')
    })
    .filter(Boolean)
    .join('\n\n')
}

export function ReleaseNoteFormDialog({
  mode = 'create',
  note,
  open,
  onOpenChange,
  solutionId,
  appSlug,
}: {
  mode?: 'create' | 'edit'
  note?: ReleaseNote
  open: boolean
  onOpenChange: (open: boolean) => void
  solutionId?: number
  appSlug?: string
}) {
  const tNav = useTranslations('nav')
  const t = useTranslations('admin')
  const uiLocale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const { languages } = useLanguages()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [solutions, setSolutions] = useState<Solution[]>([])
  const [selectedSolutionId, setSelectedSolutionId] = useState('')
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [publishedAt, setPublishedAt] = useState('')
  const [nextReleaseAt, setNextReleaseAt] = useState('')
  const [blocks, setBlocks] = useState<CanvasBlock[]>([])
  const [contentLocale, setContentLocale] = useState(uiLocale)

  const lockedApp = Boolean(solutionId) || mode === 'edit'
  const contentLanguage =
    languages.find((item) => item.code === contentLocale) ?? languages[0]
  const contentDirection = contentLanguage?.direction ?? 'ltr'
  const nextSolutionId =
    mode === 'edit' && note
      ? note.solutionId
      : (solutionId ?? (Number(selectedSolutionId) || undefined))
  const selectedApp =
    solutions.find((item) => item.id === solutionId) ??
    solutions.find((item) => item.id === note?.solutionId) ??
    solutions.find((item) => String(item.id) === selectedSolutionId)
  const mediaAppSlug = appSlug || selectedApp?.slug || ''

  useEffect(() => {
    if (!open) return
    setError('')
    setLoading(false)
    setSlugTouched(mode === 'edit')
    const nextLocale = languages.some((item) => item.code === uiLocale)
      ? uiLocale
      : (languages[0]?.code ?? uiLocale)
    setContentLocale(nextLocale)
    if (mode === 'edit' && note) {
      setTitle(note.title)
      setSlug(note.slug)
      setPublishedAt(toDatetimeLocalValue(note.publishedAt))
      setNextReleaseAt(toDatetimeLocalValue(note.nextReleaseAt))
      setBlocks(toCanvasBlocks(note, nextLocale))
      setSelectedSolutionId(String(note.solutionId))
    } else {
      setTitle('')
      setSlug('')
      setPublishedAt(toDatetimeLocalValue(new Date().toISOString()))
      setNextReleaseAt('')
      setBlocks([])
      setSelectedSolutionId(solutionId ? String(solutionId) : '')
    }
    void (async () => {
      try {
        const solutionPage = await solutionsController.get()
        setSolutions(solutionPage.data)
        if (!solutionId && !note && solutionPage.data[0]) {
          setSelectedSolutionId(String(solutionPage.data[0].id))
        }
      } catch (caught) {
        setError(caught instanceof ApiError ? caught.message : t('loadFailed'))
      }
    })()
  }, [open, mode, note, languages, solutionId, t, uiLocale])

  const onTitleChange = (value: string) => {
    setTitle(value)
    if (!slugTouched) setSlug(slugify(value))
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    const nextTitle = title.trim()
    if (!nextTitle) {
      setError(tNav('releaseTitleRequired'))
      return
    }
    if (!nextSolutionId) {
      setError(tNav('gettingStartedNeedApp'))
      return
    }
    const releasedAt = fromDatetimeLocalValue(publishedAt)
    if (!releasedAt) {
      setError(tNav('releaseTimeRequired'))
      return
    }
    setLoading(true)
    try {
      const plain = blocksToPlainText(blocks, contentLocale) || nextTitle
      const payload = {
        slug: slug || slugify(nextTitle),
        solutionId: nextSolutionId,
        title: nextTitle,
        summary: plain.slice(0, 2000),
        highlights: note?.highlights ?? [],
        body: plain.slice(0, 20000),
        tags: note?.tags ?? [],
        blocks: blocks.map((block) => ({
          kind: block.kind,
          titles: block.titles,
          body: block.body,
          mediaUrl: block.mediaUrl,
          mediaWidth: block.mediaWidth,
        })),
        estimatedMinutes: note?.estimatedMinutes ?? 3,
        publishedAt: releasedAt,
        nextReleaseAt: fromDatetimeLocalValue(nextReleaseAt),
      }
      if (mode === 'edit' && note) {
        const previousSlug = note.slug
        await releaseNotesController.put(note.id, payload)
        onOpenChange(false)
        if (previousSlug !== payload.slug && pathname.includes(`/release-notes/${previousSlug}`)) {
          router.push(
            pathname.replace(`/release-notes/${previousSlug}`, `/release-notes/${payload.slug}`),
          )
        }
        router.refresh()
        return
      }
      await releaseNotesController.post(payload)
      onOpenChange(false)
      router.refresh()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('saveFailed'))
    } finally {
      setLoading(false)
    }
  }

  const scheduleFields = [
    {
      id: 'release-published-at',
      label: t('publishedAt'),
      value: publishedAt,
      onChange: setPublishedAt,
      required: true,
    },
    {
      id: 'release-next-at',
      label: t('nextReleaseAt'),
      value: nextReleaseAt,
      onChange: setNextReleaseAt,
      required: false,
    },
  ]

  return (
    <BaseDialog open={open} onOpenChange={onOpenChange}>
      <BaseDialogContent className="app-dialog-builder">
        <BaseDialogHeader className="shrink-0 pe-8">
          <BaseDialogTitle>
            {mode === 'edit' ? tNav('editReleaseNote') : tNav('addReleaseNote')}
          </BaseDialogTitle>
          <BaseDialogDescription>
            {mode === 'edit' ? tNav('editReleaseNoteHint') : tNav('quickAddReleaseHint')}
          </BaseDialogDescription>
        </BaseDialogHeader>
        {languages.length > 0 ? (
          <BaseTabs value={contentLocale} onValueChange={setContentLocale} className="shrink-0">
            <BaseTabsList className="app-block-builder-langs">
              {languages.map((language) => (
                <BaseTabsTrigger key={language.code} value={language.code}>
                  {language.label}
                </BaseTabsTrigger>
              ))}
            </BaseTabsList>
          </BaseTabs>
        ) : null}
        <form className="flex min-h-0 flex-1 flex-col gap-4" onSubmit={(event) => void onSubmit(event)}>
          {lockedApp ? null : (
            <BaseField label={t('solution')}>
              <BaseSelect value={selectedSolutionId} onValueChange={setSelectedSolutionId}>
                <BaseSelectTrigger className="w-full">
                  <BaseSelectValue placeholder={t('solution')} />
                </BaseSelectTrigger>
                <BaseSelectContent>
                  {solutions.map((item) => (
                    <BaseSelectItem key={item.id} value={String(item.id)}>
                      {item.name}
                    </BaseSelectItem>
                  ))}
                </BaseSelectContent>
              </BaseSelect>
            </BaseField>
          )}
          <div className="app-release-meta-fields">
            {scheduleFields.map((field) => (
              <BaseField key={field.id} htmlFor={field.id} label={field.label}>
                <BaseInput
                  id={field.id}
                  type="datetime-local"
                  value={field.value}
                  required={field.required}
                  onChange={(event) => field.onChange(event.target.value)}
                />
              </BaseField>
            ))}
          </div>
          <div className="app-block-builder">
            <section className="app-block-builder-edit">
              <p className="app-block-builder-label">{tNav('blockEditPane')}</p>
              <BaseField htmlFor="release-title" label={t('titleLabel')}>
                <BaseInput
                  id="release-title"
                  value={title}
                  dir={contentDirection}
                  onChange={(event) => onTitleChange(event.target.value)}
                />
              </BaseField>
              <BlockCanvas
                blocks={blocks}
                onChange={setBlocks}
                appSlug={mediaAppSlug}
                locale={contentLocale}
                direction={contentDirection}
              />
            </section>
            <GettingStartedPreview
              names={{ [contentLocale]: title }}
              blocks={blocks}
              locale={contentLocale}
              direction={contentDirection}
              onMediaWidthChange={(key, mediaWidth) =>
                setBlocks((current) =>
                  current.map((block) => (block.key === key ? { ...block, mediaWidth } : block)),
                )
              }
            />
          </div>
          {error ? <p className="app-error">{error}</p> : null}
          {!lockedApp && solutions.length === 0 ? (
            <p className="app-muted">{tNav('quickAddNeedParent')}</p>
          ) : null}
          <div className="app-block-builder-footer">
            <BaseButton
              type="submit"
              className="w-full sm:w-auto"
              loading={loading}
              disabled={!lockedApp && !selectedSolutionId}
            >
              {mode === 'edit' ? tNav('saveReleaseNote') : tNav('addReleaseNote')}
            </BaseButton>
          </div>
        </form>
      </BaseDialogContent>
    </BaseDialog>
  )
}
