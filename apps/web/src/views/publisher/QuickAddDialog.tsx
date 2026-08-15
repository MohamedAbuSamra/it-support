'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import {
  categoriesController,
  featuresController,
  guidesController,
  modulesController,
  releaseNotesController,
  solutionsController,
  videosController,
} from '@/controllers/shared'
import { ApiError } from '@/models/shared'
import type { Category, Module, Solution } from '@aumet-help/shared'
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
  BaseTextarea,
} from '@/components/base'
import { APP_ACCESS_PREFIX } from '@/config/apps'
import { ImageUploadField, MediaField } from './MediaField'
import type { PublisherAddSection } from './PublisherAddButton'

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

function formString(form: FormData, name: string): string {
  return String(form.get(name) ?? '').trim()
}

const sectionCopy: Record<
  PublisherAddSection,
  { titleKey: string; hintKey: string }
> = {
  apps: { titleKey: 'addApp', hintKey: 'quickAddAppHint' },
  gettingStarted: {
    titleKey: 'addGettingStarted',
    hintKey: 'quickAddModuleHint',
  },
  modules: { titleKey: 'addModule', hintKey: 'quickAddModuleHint' },
  guides: { titleKey: 'addGuide', hintKey: 'quickAddGuideHint' },
  features: { titleKey: 'addFeature', hintKey: 'quickAddFeatureHint' },
  videos: { titleKey: 'addVideo', hintKey: 'quickAddVideoHint' },
  releaseNotes: {
    titleKey: 'addReleaseNote',
    hintKey: 'quickAddReleaseHint',
  },
}

export function QuickAddDialog({
  section,
  open,
  onOpenChange,
}: {
  section: PublisherAddSection
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const tNav = useTranslations('nav')
  const t = useTranslations('admin')
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [solutions, setSolutions] = useState<Solution[]>([])
  const [modules, setModules] = useState<Module[]>([])
  const [solutionId, setSolutionId] = useState('')
  const [moduleId, setModuleId] = useState('')
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [logoUrl, setLogoUrl] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [thumbnailUrl, setThumbnailUrl] = useState('')

  const copy = sectionCopy[section]

  useEffect(() => {
    if (!open) return
    setError('')
    setLoading(false)
    setTitle('')
    setSlug('')
    setSlugTouched(false)
    setLogoUrl('')
    setVideoUrl('')
    setThumbnailUrl('')
    setSolutionId('')
    setModuleId('')
    void (async () => {
      try {
        const [categoryPage, solutionPage, modulePage] = await Promise.all([
          categoriesController.get(),
          solutionsController.get(),
          modulesController.get(),
        ])
        setCategories(categoryPage.data)
        setSolutions(solutionPage.data)
        setModules(modulePage.data)
        if (solutionPage.data[0]) setSolutionId(String(solutionPage.data[0].id))
        if (modulePage.data[0]) setModuleId(String(modulePage.data[0].id))
      } catch (caught) {
        setError(caught instanceof ApiError ? caught.message : t('loadFailed'))
      }
    })()
  }, [open, t])

  const onTitleChange = (value: string) => {
    setTitle(value)
    if (!slugTouched) setSlug(slugify(value))
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    const form = new FormData(event.currentTarget)
    try {
      if (section === 'apps') {
        const appsCategory =
          categories.find((item) => item.slug === 'apps') ??
          (await categoriesController.post({
            name: 'Apps',
            slug: 'apps',
            description: 'Product apps in this help center.',
          }))
        const appName = formString(form, 'name') || title
        const appSlug = slug || slugify(appName)
        const nextLogoUrl = logoUrl || formString(form, 'logoUrl')
        if (!nextLogoUrl) {
          setError(t('logoRequired'))
          setLoading(false)
          return
        }
        await solutionsController.post({
          name: appName,
          names: { en: appName },
          slug: appSlug,
          shortName: appName.slice(0, 40) || 'App',
          tagline: appName,
          description: appName,
          accent: '#04bca6',
          logoUrl: nextLogoUrl,
          categoryId: appsCategory.id,
        })
      } else if (section === 'gettingStarted' || section === 'modules') {
        await modulesController.post({
          slug: slug || slugify(title),
          title: title || formString(form, 'title'),
          description: formString(form, 'description'),
          icon: 'box',
          color: '#04bca6',
          solutionId: Number(solutionId),
          order: Number(formString(form, 'order') || 0),
        })
      } else if (section === 'guides') {
        await guidesController.post({
          slug: slug || slugify(title),
          moduleId: Number(moduleId),
          title: title || formString(form, 'title'),
          description: formString(form, 'description'),
          content: formString(form, 'content'),
          steps: [],
          tags: [],
          estimatedMinutes: Number(formString(form, 'minutes') || 5),
          difficulty: 'beginner',
        })
      } else if (section === 'features') {
        await featuresController.post({
          slug: slug || slugify(title),
          moduleId: Number(moduleId),
          title: title || formString(form, 'title'),
          shortDescription: formString(form, 'shortDescription'),
          overview: formString(form, 'overview'),
          outcomes: [],
          steps: [],
          tags: [],
          estimatedMinutes: Number(formString(form, 'minutes') || 5),
          difficulty: 'beginner',
        })
      } else if (section === 'videos') {
        const nextVideoUrl = videoUrl || formString(form, 'videoUrl')
        if (!nextVideoUrl) {
          setError(t('videoRequired'))
          setLoading(false)
          return
        }
        await videosController.post({
          slug: slug || slugify(title),
          moduleId: Number(moduleId),
          title: title || formString(form, 'title'),
          description: formString(form, 'description'),
          thumbnail: thumbnailUrl || formString(form, 'thumbnail') || 'https://placehold.co/640x360',
          videoUrl: nextVideoUrl,
          durationMinutes: Number(formString(form, 'minutes') || 5),
          difficulty: 'beginner',
          tags: [],
        })
      } else if (section === 'releaseNotes') {
        await releaseNotesController.post({
          slug: slug || slugify(title),
          solutionId: Number(solutionId),
          version: formString(form, 'version') || '1.0.0',
          title: title || formString(form, 'title'),
          summary: formString(form, 'summary'),
          highlights: [],
          body: formString(form, 'body'),
          tags: [],
          estimatedMinutes: Number(formString(form, 'minutes') || 3),
          publishedAt: new Date().toISOString(),
        })
      }
      onOpenChange(false)
      router.refresh()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('saveFailed'))
    } finally {
      setLoading(false)
    }
  }

  const needsSolution = section === 'gettingStarted' || section === 'modules' || section === 'releaseNotes'
  const needsModule =
    section === 'guides' || section === 'features' || section === 'videos'
  const selectedModule = modules.find((item) => String(item.id) === moduleId)
  const mediaAppSlug =
    solutions.find((item) => item.id === selectedModule?.solutionId)?.slug ??
    solutions.find((item) => String(item.id) === solutionId)?.slug ??
    ''

  return (
    <BaseDialog open={open} onOpenChange={onOpenChange}>
      <BaseDialogContent className="max-h-[min(40rem,90svh)] overflow-y-auto sm:max-w-lg">
        <BaseDialogHeader>
          <BaseDialogTitle>{tNav(copy.titleKey)}</BaseDialogTitle>
          <BaseDialogDescription>{tNav(copy.hintKey)}</BaseDialogDescription>
        </BaseDialogHeader>

        <form className="mt-4 space-y-3" onSubmit={(event) => void onSubmit(event)}>
          {needsSolution ? (
            <BaseField label={t('solution')}>
              <BaseSelect value={solutionId} onValueChange={setSolutionId}>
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
          ) : null}

          {needsModule ? (
            <BaseField label={t('module')}>
              <BaseSelect value={moduleId} onValueChange={setModuleId}>
                <BaseSelectTrigger className="w-full">
                  <BaseSelectValue placeholder={t('module')} />
                </BaseSelectTrigger>
                <BaseSelectContent>
                  {modules.map((item) => (
                    <BaseSelectItem key={item.id} value={String(item.id)}>
                      {item.title}
                    </BaseSelectItem>
                  ))}
                </BaseSelectContent>
              </BaseSelect>
            </BaseField>
          ) : null}

          {section === 'apps' ? (
            <>
              <BaseField htmlFor="quick-name" label={t('name')}>
                <BaseInput
                  id="quick-name"
                  name="name"
                  value={title}
                  onChange={(event) => onTitleChange(event.target.value)}
                  required
                />
              </BaseField>
              <BaseField htmlFor="quick-slug" label={t('accessSlug')}>
                <div className="flex overflow-hidden rounded-xl border border-input bg-card shadow-sm focus-within:ring-2 focus-within:ring-ring">
                  <span className="inline-flex shrink-0 items-center border-e border-input bg-muted px-3 text-sm text-muted-foreground">
                    {APP_ACCESS_PREFIX}/
                  </span>
                  <BaseInput
                    id="quick-slug"
                    name="slug"
                    value={slug}
                    onChange={(event) => {
                      setSlugTouched(true)
                      setSlug(slugify(event.target.value) || event.target.value)
                    }}
                    className="border-0 shadow-none focus-visible:ring-0"
                    placeholder="app-slug"
                    required
                  />
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {tNav('appAccessHint', {
                    path: slug ? `${APP_ACCESS_PREFIX}/${slug}` : `${APP_ACCESS_PREFIX}/…`,
                  })}
                </p>
              </BaseField>
              <ImageUploadField
                name="logoUrl"
                label={t('logo')}
                appSlug={slug}
                value={logoUrl}
                onChange={setLogoUrl}
              />
              <p className="app-muted">{tNav('appCategoryAuto')}</p>
            </>
          ) : null}

          {section === 'gettingStarted' || section === 'modules' ? (
            <>
              <BaseField htmlFor="quick-title" label={t('titleLabel')}>
                <BaseInput
                  id="quick-title"
                  name="title"
                  value={title}
                  onChange={(event) => onTitleChange(event.target.value)}
                  required
                />
              </BaseField>
              <BaseField htmlFor="quick-slug" label={t('slug')}>
                <BaseInput
                  id="quick-slug"
                  name="slug"
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true)
                    setSlug(event.target.value)
                  }}
                  required
                />
              </BaseField>
              <BaseField htmlFor="quick-description" label={t('description')}>
                <BaseTextarea id="quick-description" name="description" required rows={3} />
              </BaseField>
              <BaseField htmlFor="quick-order" label={t('order')}>
                <BaseInput id="quick-order" name="order" type="number" defaultValue="0" />
              </BaseField>
            </>
          ) : null}

          {section === 'guides' ? (
            <>
              <BaseField htmlFor="quick-title" label={t('titleLabel')}>
                <BaseInput
                  id="quick-title"
                  name="title"
                  value={title}
                  onChange={(event) => onTitleChange(event.target.value)}
                  required
                />
              </BaseField>
              <BaseField htmlFor="quick-slug" label={t('slug')}>
                <BaseInput
                  id="quick-slug"
                  name="slug"
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true)
                    setSlug(event.target.value)
                  }}
                  required
                />
              </BaseField>
              <BaseField htmlFor="quick-description" label={t('description')}>
                <BaseTextarea id="quick-description" name="description" required rows={2} />
              </BaseField>
              <BaseField htmlFor="quick-content" label={t('content')}>
                <BaseTextarea id="quick-content" name="content" required rows={4} />
              </BaseField>
              <BaseField htmlFor="quick-minutes" label={t('minutes')}>
                <BaseInput id="quick-minutes" name="minutes" type="number" defaultValue="5" />
              </BaseField>
            </>
          ) : null}

          {section === 'features' ? (
            <>
              <BaseField htmlFor="quick-title" label={t('titleLabel')}>
                <BaseInput
                  id="quick-title"
                  name="title"
                  value={title}
                  onChange={(event) => onTitleChange(event.target.value)}
                  required
                />
              </BaseField>
              <BaseField htmlFor="quick-slug" label={t('slug')}>
                <BaseInput
                  id="quick-slug"
                  name="slug"
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true)
                    setSlug(event.target.value)
                  }}
                  required
                />
              </BaseField>
              <BaseField htmlFor="quick-short" label={t('shortDescription')}>
                <BaseTextarea id="quick-short" name="shortDescription" required rows={2} />
              </BaseField>
              <BaseField htmlFor="quick-overview" label={t('overview')}>
                <BaseTextarea id="quick-overview" name="overview" required rows={3} />
              </BaseField>
              <BaseField htmlFor="quick-minutes" label={t('minutes')}>
                <BaseInput id="quick-minutes" name="minutes" type="number" defaultValue="5" />
              </BaseField>
            </>
          ) : null}

          {section === 'videos' ? (
            <>
              <BaseField htmlFor="quick-title" label={t('titleLabel')}>
                <BaseInput
                  id="quick-title"
                  name="title"
                  value={title}
                  onChange={(event) => onTitleChange(event.target.value)}
                  required
                />
              </BaseField>
              <BaseField htmlFor="quick-slug" label={t('slug')}>
                <BaseInput
                  id="quick-slug"
                  name="slug"
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true)
                    setSlug(event.target.value)
                  }}
                  required
                />
              </BaseField>
              <BaseField htmlFor="quick-description" label={t('description')}>
                <BaseTextarea id="quick-description" name="description" required rows={2} />
              </BaseField>
              <MediaField
                name="videoUrl"
                label={t('videoUrl')}
                kind="video"
                appSlug={mediaAppSlug}
                value={videoUrl}
                onChange={setVideoUrl}
              />
              <MediaField
                name="thumbnail"
                label={t('thumbnail')}
                kind="image"
                appSlug={mediaAppSlug}
                required={false}
                value={thumbnailUrl}
                onChange={setThumbnailUrl}
              />
              <BaseField htmlFor="quick-minutes" label={t('minutes')}>
                <BaseInput id="quick-minutes" name="minutes" type="number" defaultValue="5" />
              </BaseField>
            </>
          ) : null}

          {section === 'releaseNotes' ? (
            <>
              <BaseField htmlFor="quick-title" label={t('titleLabel')}>
                <BaseInput
                  id="quick-title"
                  name="title"
                  value={title}
                  onChange={(event) => onTitleChange(event.target.value)}
                  required
                />
              </BaseField>
              <BaseField htmlFor="quick-slug" label={t('slug')}>
                <BaseInput
                  id="quick-slug"
                  name="slug"
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true)
                    setSlug(event.target.value)
                  }}
                  required
                />
              </BaseField>
              <BaseField htmlFor="quick-version" label={t('version')}>
                <BaseInput id="quick-version" name="version" defaultValue="1.0.0" required />
              </BaseField>
              <BaseField htmlFor="quick-summary" label={t('summary')}>
                <BaseTextarea id="quick-summary" name="summary" required rows={2} />
              </BaseField>
              <BaseField htmlFor="quick-body" label={t('content')}>
                <BaseTextarea id="quick-body" name="body" required rows={4} />
              </BaseField>
              <BaseField htmlFor="quick-minutes" label={t('minutes')}>
                <BaseInput id="quick-minutes" name="minutes" type="number" defaultValue="3" />
              </BaseField>
            </>
          ) : null}

          {error ? <p className="app-error">{error}</p> : null}

          {(needsSolution && solutions.length === 0) || (needsModule && modules.length === 0) ? (
            <p className="app-muted">{tNav('quickAddNeedParent')}</p>
          ) : null}

          <BaseButton
            type="submit"
            className="w-full"
            loading={loading}
            disabled={
              (needsSolution && !solutionId) ||
              (needsModule && !moduleId)
            }
          >
            {tNav(copy.titleKey)}
          </BaseButton>
        </form>
      </BaseDialogContent>
    </BaseDialog>
  )
}
