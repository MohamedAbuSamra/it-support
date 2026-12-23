'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'
import {
  canonicalLocaleText,
  localeTextMapForLanguages,
  localeTextMapFromWrite,
  parseLocaleTextMap,
  primaryLocaleCode,
  type GettingStarted,
  type LocaleTextMap,
  type Solution,
} from '@it-support/shared'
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
import { gettingStartedController, solutionsController } from '@/controllers/shared'
import { ApiError } from '@/models/shared'
import { useLanguages } from '@/providers/languages'
import { BlockCanvas, type CanvasBlock } from './BlockCanvas'
import { GettingStartedPreview } from './GettingStartedPreview'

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

function toCanvasBlocks(article: GettingStarted): CanvasBlock[] {
  return article.blocks.map((block) => ({
    key: `block-${block.id}`,
    id: block.id,
    kind: block.kind,
    titles: { ...block.titles },
    body: { ...block.body },
    mediaUrl: block.mediaUrl,
    mediaWidth: block.mediaWidth,
  }))
}

export function GettingStartedFormDialog({
  mode = 'create',
  article,
  open,
  onOpenChange,
  solutionId,
  appSlug,
}: {
  mode?: 'create' | 'edit'
  article?: GettingStarted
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
  const [names, setNames] = useState<LocaleTextMap>({})
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [blocks, setBlocks] = useState<CanvasBlock[]>([])
  const [contentLocale, setContentLocale] = useState(uiLocale)

  const lockedApp = Boolean(solutionId) || mode === 'edit'
  const primaryCode = primaryLocaleCode(languages)
  const contentLanguage =
    languages.find((item) => item.code === contentLocale) ?? languages[0]
  const contentDirection = contentLanguage?.direction ?? 'ltr'
  const selectedApp =
    solutions.find((item) => item.id === solutionId) ??
    solutions.find((item) => item.id === article?.solutionId) ??
    solutions.find((item) => String(item.id) === selectedSolutionId)
  const mediaAppSlug = appSlug || article?.solutionSlug || selectedApp?.slug || ''

  useEffect(() => {
    if (!open) return
    setError('')
    setLoading(false)
    setSlugTouched(mode === 'edit')
    const nextLocale = languages.some((item) => item.code === uiLocale)
      ? uiLocale
      : primaryLocaleCode(languages)
    setContentLocale(nextLocale)
    if (mode === 'edit' && article) {
      setNames(
        localeTextMapForLanguages(languages, localeTextMapFromWrite(article.names, article.name)),
      )
      setSlug(article.slug)
      setBlocks(toCanvasBlocks(article))
      setSelectedSolutionId(String(article.solutionId))
      return
    }
    setNames(localeTextMapForLanguages(languages))
    setSlug('')
    setBlocks([])
    setSelectedSolutionId(solutionId ? String(solutionId) : '')
    void (async () => {
      try {
        const page = await solutionsController.get()
        setSolutions(page.data)
        if (!solutionId && page.data[0]) setSelectedSolutionId(String(page.data[0].id))
      } catch (caught) {
        setError(caught instanceof ApiError ? caught.message : t('loadFailed'))
      }
    })()
  }, [open, mode, article, languages, solutionId, t, uiLocale])

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const nextNames = parseLocaleTextMap(names)
      const title = canonicalLocaleText(nextNames)
      if (!title) {
        setError(tNav('gettingStartedTitleRequired'))
        setLoading(false)
        return
      }
      const nextSolutionId =
        mode === 'edit' && article
          ? article.solutionId
          : (solutionId ?? Number(selectedSolutionId))
      if (!nextSolutionId) {
        setError(tNav('gettingStartedNeedApp'))
        setLoading(false)
        return
      }
      const payload = {
        name: title,
        names: nextNames,
        slug: slug || slugify(title),
        solutionId: nextSolutionId,
        blocks: blocks.map((block) => ({
          kind: block.kind,
          titles: block.titles,
          body: block.body,
          mediaUrl: block.mediaUrl,
          mediaWidth: block.mediaWidth,
        })),
      }
      if (mode === 'edit' && article) {
        const previousSlug = article.slug
        await gettingStartedController.put(article.id, payload)
        onOpenChange(false)
        if (previousSlug !== payload.slug && pathname.includes(`/getting-started/${previousSlug}`)) {
          router.push(pathname.replace(`/getting-started/${previousSlug}`, `/getting-started/${payload.slug}`))
        }
        router.refresh()
        return
      }
      await gettingStartedController.post(payload)
      onOpenChange(false)
      router.refresh()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('saveFailed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <BaseDialog open={open} onOpenChange={onOpenChange}>
      <BaseDialogContent className="app-dialog-builder">
        <BaseDialogHeader className="shrink-0 pe-8">
          <BaseDialogTitle>
            {mode === 'edit' ? tNav('editGettingStarted') : tNav('addGettingStarted')}
          </BaseDialogTitle>
          <BaseDialogDescription>
            {mode === 'edit' ? tNav('editGettingStartedHint') : tNav('quickAddGettingStartedHint')}
          </BaseDialogDescription>
        </BaseDialogHeader>
        {languages.length > 0 ? (
          <BaseTabs
            value={contentLocale}
            onValueChange={setContentLocale}
            className="shrink-0"
          >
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
          <div className="app-block-builder">
            <section className="app-block-builder-edit">
              <p className="app-block-builder-label">{tNav('blockEditPane')}</p>
              <BaseField
                htmlFor="getting-started-title"
                label={tNav('titleInLanguage', {
                  language: contentLanguage?.label ?? contentLocale,
                })}
              >
                <BaseInput
                  id="getting-started-title"
                  value={names[contentLocale] ?? ''}
                  dir={contentDirection}
                  onChange={(event) => {
                    const nextValue = event.target.value
                    setNames({ ...names, [contentLocale]: nextValue })
                    if (contentLocale === primaryCode && !slugTouched) setSlug(slugify(nextValue))
                  }}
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
              names={names}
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
              {mode === 'edit' ? tNav('saveGettingStarted') : tNav('addGettingStarted')}
            </BaseButton>
          </div>
        </form>
      </BaseDialogContent>
    </BaseDialog>
  )
}
