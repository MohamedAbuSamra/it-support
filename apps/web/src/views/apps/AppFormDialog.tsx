'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useTranslations } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'
import {
  canonicalSolutionName,
  parseLocaleNameMap,
  type Language,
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
} from '@/components/base'
import { APP_ACCESS_PREFIX } from '@/config/apps'
import { languagesController } from '@/controllers/languages'
import { categoriesController, solutionsController } from '@/controllers/shared'
import { ApiError } from '@/models/shared'
import { ImageUploadField } from '@/views/publisher/MediaField'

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

function defaultLanguageCode(languages: Language[]): string {
  return languages.find((item) => item.code === 'en')?.code ?? languages[0]?.code ?? 'en'
}

export function AppFormDialog({
  mode,
  app,
  open,
  onOpenChange,
}: {
  mode: 'create' | 'edit'
  app?: Solution
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const tNav = useTranslations('nav')
  const t = useTranslations('admin')
  const router = useRouter()
  const pathname = usePathname()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [languages, setLanguages] = useState<Language[]>([])
  const [names, setNames] = useState<Record<string, string>>({})
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [logoUrl, setLogoUrl] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    setLoading(false)
    setSlugTouched(mode === 'edit')
    void (async () => {
      try {
        const enabled = await languagesController.listEnabled()
        setLanguages(enabled)
        if (mode === 'edit' && app) {
          const existing = parseLocaleNameMap(app.names)
          if (!existing.en && app.name) existing.en = app.name
          setNames(
            Object.fromEntries(enabled.map((item) => [item.code, existing[item.code] ?? ''])),
          )
          setSlug(app.slug)
          setLogoUrl(app.logoUrl)
          return
        }
        setNames(Object.fromEntries(enabled.map((item) => [item.code, ''])))
        setSlug('')
        setLogoUrl('')
      } catch (caught) {
        setError(caught instanceof ApiError ? caught.message : t('loadFailed'))
      }
    })()
  }, [open, mode, app, t])

  const primaryCode = defaultLanguageCode(languages)

  const onPrimaryNameChange = (value: string) => {
    setNames((current) => ({ ...current, [primaryCode]: value }))
    if (!slugTouched) setSlug(slugify(value))
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const nextNames = parseLocaleNameMap(names)
      const appName = canonicalSolutionName(nextNames)
      if (!appName) {
        setError(tNav('appNameRequired'))
        setLoading(false)
        return
      }
      const appSlug = slug || slugify(appName)
      const nextLogoUrl = logoUrl.trim()
      if (!nextLogoUrl) {
        setError(t('logoRequired'))
        setLoading(false)
        return
      }

      if (mode === 'edit' && app) {
        const previousSlug = app.slug
        let categoryId = app.categoryId
        if (!categoryId) {
          const categories = await categoriesController.get()
          const appsCategory =
            categories.data.find((item) => item.slug === 'apps') ??
            (await categoriesController.post({
              name: 'Apps',
              slug: 'apps',
              description: 'Product apps in this help center.',
            }))
          categoryId = appsCategory.id
        }
        await solutionsController.put(app.id, {
          name: appName,
          names: nextNames,
          slug: appSlug,
          shortName: app.shortName || appName.slice(0, 40) || 'App',
          tagline: app.tagline || appName,
          description: app.description || appName,
          accent: app.accent || '#04bca6',
          logoUrl: nextLogoUrl,
          categoryId,
        })
        onOpenChange(false)
        if (previousSlug !== appSlug && pathname.includes(`/apps/${previousSlug}`)) {
          router.push(`/apps/${appSlug}`)
        }
        router.refresh()
        return
      }

      const categories = await categoriesController.get()
      const appsCategory =
        categories.data.find((item) => item.slug === 'apps') ??
        (await categoriesController.post({
          name: 'Apps',
          slug: 'apps',
          description: 'Product apps in this help center.',
        }))
      await solutionsController.post({
        name: appName,
        names: nextNames,
        slug: appSlug,
        shortName: appName.slice(0, 40) || 'App',
        tagline: appName,
        description: appName,
        accent: '#04bca6',
        logoUrl: nextLogoUrl,
        categoryId: appsCategory.id,
      })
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
      <BaseDialogContent className="max-h-[min(40rem,90svh)] overflow-y-auto sm:max-w-lg">
        <BaseDialogHeader>
          <BaseDialogTitle>
            {mode === 'edit' ? tNav('editApp') : tNav('addApp')}
          </BaseDialogTitle>
          <BaseDialogDescription>
            {mode === 'edit' ? tNav('editAppHint') : tNav('quickAddAppHint')}
          </BaseDialogDescription>
        </BaseDialogHeader>

        <form className="mt-4 space-y-3" onSubmit={(event) => void onSubmit(event)}>
          {languages.map((language) => {
            const fieldId = `app-form-name-${language.code}`
            const isPrimary = language.code === primaryCode
            return (
              <BaseField
                key={language.id}
                htmlFor={fieldId}
                label={tNav('appNameInLanguage', { language: language.label })}
              >
                <BaseInput
                  id={fieldId}
                  name={`names.${language.code}`}
                  value={names[language.code] ?? ''}
                  dir={language.direction}
                  required={isPrimary}
                  onChange={(event) => {
                    if (isPrimary) onPrimaryNameChange(event.target.value)
                    else {
                      setNames((current) => ({
                        ...current,
                        [language.code]: event.target.value,
                      }))
                    }
                  }}
                />
              </BaseField>
            )
          })}
          <p className="app-muted">{tNav('appNamesHint')}</p>
          <BaseField htmlFor="app-form-slug" label={t('accessSlug')}>
            <div className="flex overflow-hidden rounded-xl border border-input bg-card shadow-sm focus-within:ring-2 focus-within:ring-ring">
              <span className="inline-flex shrink-0 items-center border-e border-input bg-muted px-3 text-sm text-muted-foreground">
                {APP_ACCESS_PREFIX}/
              </span>
              <BaseInput
                id="app-form-slug"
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
          {error ? <p className="app-error">{error}</p> : null}
          <BaseButton type="submit" className="w-full" loading={loading}>
            {mode === 'edit' ? tNav('saveApp') : tNav('addApp')}
          </BaseButton>
        </form>
      </BaseDialogContent>
    </BaseDialog>
  )
}
