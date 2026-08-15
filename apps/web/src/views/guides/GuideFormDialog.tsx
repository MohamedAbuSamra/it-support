'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'
import {
  canonicalLocaleText,
  type Guide,
  type Module,
  type Solution,
} from '@aumet-help/shared'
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
import { guidesController, modulesController, solutionsController } from '@/controllers/shared'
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

function toCanvasBlocks(guide: Guide, locale: string): CanvasBlock[] {
  if (guide.blocks.length > 0) {
    return guide.blocks.map((block) => ({
      key: `block-${block.id}`,
      id: block.id,
      kind: block.kind,
      titles: { ...block.titles },
      body: { ...block.body },
      mediaUrl: block.mediaUrl,
      mediaWidth: block.mediaWidth,
    }))
  }
  if (!guide.content.trim()) return []
  return [
    {
      key: 'legacy-content',
      kind: 'text',
      titles: {},
      body: { [locale]: guide.content },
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

async function resolveModuleId(solutionId: number, selectedModuleId: string): Promise<number> {
  if (selectedModuleId) return Number(selectedModuleId)
  const page = await modulesController.listBySolution(solutionId)
  if (page.data[0]) return page.data[0].id
  const created = await modulesController.post({
    slug: 'guides',
    title: 'Guides',
    description: 'How-to guides',
    icon: 'book',
    color: '#04bca6',
    solutionId,
    order: 0,
  })
  return created.id
}

export function GuideFormDialog({
  mode = 'create',
  guide,
  open,
  onOpenChange,
  solutionId,
  appSlug,
}: {
  mode?: 'create' | 'edit'
  guide?: Guide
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
  const [modules, setModules] = useState<Module[]>([])
  const [selectedSolutionId, setSelectedSolutionId] = useState('')
  const [selectedModuleId, setSelectedModuleId] = useState('')
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [blocks, setBlocks] = useState<CanvasBlock[]>([])
  const [contentLocale, setContentLocale] = useState(uiLocale)

  const lockedApp = Boolean(solutionId) || mode === 'edit'
  const contentLanguage =
    languages.find((item) => item.code === contentLocale) ?? languages[0]
  const contentDirection = contentLanguage?.direction ?? 'ltr'
  const nextSolutionId =
    mode === 'edit' && guide
      ? guide.solutionId
      : (solutionId ?? (Number(selectedSolutionId) || undefined))
  const appModules = modules.filter((item) => item.solutionId === nextSolutionId)
  const selectedApp =
    solutions.find((item) => item.id === solutionId) ??
    solutions.find((item) => item.id === guide?.solutionId) ??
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
    if (mode === 'edit' && guide) {
      setTitle(guide.title)
      setSlug(guide.slug)
      setBlocks(toCanvasBlocks(guide, nextLocale))
      setSelectedSolutionId(String(guide.solutionId))
      setSelectedModuleId(String(guide.moduleId))
    } else {
      setTitle('')
      setSlug('')
      setBlocks([])
      setSelectedSolutionId(solutionId ? String(solutionId) : '')
      setSelectedModuleId('')
    }
    void (async () => {
      try {
        const solutionPage = await solutionsController.get()
        setSolutions(solutionPage.data)
        if (!solutionId && !guide && solutionPage.data[0]) {
          setSelectedSolutionId(String(solutionPage.data[0].id))
        }
      } catch (caught) {
        setError(caught instanceof ApiError ? caught.message : t('loadFailed'))
      }
    })()
  }, [open, mode, guide, languages, solutionId, t, uiLocale])

  useEffect(() => {
    if (!open || !nextSolutionId) return
    void modulesController.listBySolution(nextSolutionId).then((page) => {
      setModules(page.data)
    }).catch((caught: unknown) => {
      setError(caught instanceof ApiError ? caught.message : t('loadFailed'))
    })
  }, [open, nextSolutionId, t])

  useEffect(() => {
    if (!open || mode === 'edit' || !nextSolutionId) return
    const forApp = modules.filter((item) => item.solutionId === nextSolutionId)
    if (forApp.length === 1 && forApp[0]) {
      setSelectedModuleId(String(forApp[0].id))
    }
  }, [open, mode, modules, nextSolutionId])

  const onTitleChange = (value: string) => {
    setTitle(value)
    if (!slugTouched) setSlug(slugify(value))
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    const nextTitle = title.trim()
    if (!nextTitle) {
      setError(tNav('guideTitleRequired'))
      return
    }
    if (!nextSolutionId) {
      setError(tNav('gettingStartedNeedApp'))
      return
    }
    setLoading(true)
    try {
      const moduleId =
        mode === 'edit' && guide
          ? guide.moduleId
          : await resolveModuleId(nextSolutionId, selectedModuleId)
      const plain = blocksToPlainText(blocks, contentLocale) || nextTitle
      const payload = {
        slug: slug || slugify(nextTitle),
        moduleId,
        title: nextTitle,
        description: plain.slice(0, 2000),
        content: plain.slice(0, 20000),
        steps: [],
        tags: [],
        blocks: blocks.map((block) => ({
          kind: block.kind,
          titles: block.titles,
          body: block.body,
          mediaUrl: block.mediaUrl,
          mediaWidth: block.mediaWidth,
        })),
        estimatedMinutes: guide?.estimatedMinutes ?? 5,
        difficulty: guide?.difficulty ?? ('beginner' as const),
      }
      if (mode === 'edit' && guide) {
        const previousSlug = guide.slug
        await guidesController.put(guide.id, payload)
        onOpenChange(false)
        if (previousSlug !== payload.slug && pathname.includes(`/guides/${previousSlug}`)) {
          router.push(pathname.replace(`/guides/${previousSlug}`, `/guides/${payload.slug}`))
        }
        router.refresh()
        return
      }
      await guidesController.post(payload)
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
            {mode === 'edit' ? tNav('editGuide') : tNav('addGuide')}
          </BaseDialogTitle>
          <BaseDialogDescription>
            {mode === 'edit' ? tNav('editGuideHint') : tNav('quickAddGuideHint')}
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
          {appModules.length > 1 ? (
            <BaseField label={t('module')}>
              <BaseSelect value={selectedModuleId} onValueChange={setSelectedModuleId}>
                <BaseSelectTrigger className="w-full">
                  <BaseSelectValue placeholder={t('module')} />
                </BaseSelectTrigger>
                <BaseSelectContent>
                  {appModules.map((item) => (
                    <BaseSelectItem key={item.id} value={String(item.id)}>
                      {item.title}
                    </BaseSelectItem>
                  ))}
                </BaseSelectContent>
              </BaseSelect>
            </BaseField>
          ) : null}
          <div className="app-block-builder">
            <section className="app-block-builder-edit">
              <p className="app-block-builder-label">{tNav('blockEditPane')}</p>
              <BaseField htmlFor="guide-title" label={t('titleLabel')}>
                <BaseInput
                  id="guide-title"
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
              {mode === 'edit' ? tNav('saveGuide') : tNav('addGuide')}
            </BaseButton>
          </div>
        </form>
      </BaseDialogContent>
    </BaseDialog>
  )
}
