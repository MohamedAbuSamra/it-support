'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useTranslations } from 'next-intl'
import {
  categoriesController,
  featuresController,
  guidesController,
  modulesController,
  solutionsController,
} from '@/controllers/shared'
import { ApiError } from '@/models/shared'
import type { Category, Feature, Guide, Module, Solution } from '@aumet-help/shared'
import { MediaField } from '@/views/publisher'
import {
  BaseButton,
  BaseCard,
  BaseCardContent,
  BaseCardHeader,
  BaseCardTitle,
  BaseField,
  BaseInput,
  BasePanelRow,
  BaseSelect,
  BaseSelectContent,
  BaseSelectItem,
  BaseSelectTrigger,
  BaseSelectValue,
  BaseTextarea,
} from '@/components/base'

type AdminCopy =
  | 'categories'
  | 'solutions'
  | 'modules'
  | 'name'
  | 'slug'
  | 'logo'
  | 'accessSlug'
  | 'description'
  | 'shortName'
  | 'tagline'
  | 'accent'
  | 'category'
  | 'solution'
  | 'titleLabel'
  | 'order'
  | 'addCategory'
  | 'addSolution'
  | 'addModule'
  | 'guides'
  | 'features'
  | 'content'
  | 'overview'
  | 'shortDescription'
  | 'minutes'
  | 'addGuide'
  | 'addFeature'
  | 'module'

type TextField = {
  kind: 'text'
  id: string
  name: string
  label: AdminCopy
  input: 'input' | 'textarea'
  type?: string
  defaultValue?: string
  value?: string
  onChange?: (value: string) => void
  wide?: boolean
}

type SelectField = {
  kind: 'select'
  id: string
  label: AdminCopy
  value: string
  onValueChange: (value: string) => void
  options: Array<{ id: number; name: string }>
}

type HiddenField = {
  kind: 'hidden'
  name: string
  value: string
}

type UploadField = {
  kind: 'upload'
  id: string
  name: string
  label: AdminCopy
  value: string
  onChange: (url: string) => void
  mediaKind?: 'image' | 'video'
  appSlug: string
}

type CatalogField = TextField | SelectField | HiddenField | UploadField

type CatalogSection = {
  key: string
  title: AdminCopy
  submit: AdminCopy
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  fields: CatalogField[]
  items: Array<{ id: number; text: string }>
}

function formString(form: FormData, name: string): string {
  return String(form.get(name) ?? '')
}

function CatalogFieldControl({
  field,
  t,
}: {
  field: CatalogField
  t: (key: AdminCopy) => string
}) {
  if (field.kind === 'hidden') {
    return <input type="hidden" name={field.name} value={field.value} />
  }
  if (field.kind === 'upload') {
    return (
      <MediaField
        name={field.name}
        label={t(field.label)}
        kind={field.mediaKind ?? 'image'}
        appSlug={field.appSlug}
        value={field.value}
        onChange={field.onChange}
      />
    )
  }
  if (field.kind === 'select') {
    return (
      <BaseField label={t(field.label)}>
        <BaseSelect value={field.value} onValueChange={field.onValueChange}>
          <BaseSelectTrigger aria-label={t(field.label)}>
            <BaseSelectValue placeholder={t(field.label)} />
          </BaseSelectTrigger>
          <BaseSelectContent>
            {field.options.map((item) => (
              <BaseSelectItem key={item.id} value={String(item.id)}>
                {item.name}
              </BaseSelectItem>
            ))}
          </BaseSelectContent>
        </BaseSelect>
      </BaseField>
    )
  }
  return (
    <BaseField
      htmlFor={field.id}
      label={t(field.label)}
      className={field.wide ? 'sm:col-span-2' : undefined}
    >
      {field.input === 'textarea' ? (
        <BaseTextarea id={field.id} name={field.name} required />
      ) : field.onChange ? (
        <BaseInput
          id={field.id}
          name={field.name}
          type={field.type}
          value={field.value ?? ''}
          onChange={(event) => field.onChange?.(event.target.value)}
          required
        />
      ) : (
        <BaseInput
          id={field.id}
          name={field.name}
          type={field.type}
          defaultValue={field.defaultValue}
          required
        />
      )}
    </BaseField>
  )
}

export function AdminCatalogPanel() {
  const t = useTranslations('admin')
  const [categories, setCategories] = useState<Category[]>([])
  const [solutions, setSolutions] = useState<Solution[]>([])
  const [modules, setModules] = useState<Module[]>([])
  const [guides, setGuides] = useState<Guide[]>([])
  const [features, setFeatures] = useState<Feature[]>([])
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState<string | null>(null)
  const [categoryId, setCategoryId] = useState('')
  const [solutionId, setSolutionId] = useState('')
  const [moduleId, setModuleId] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const [solutionSlug, setSolutionSlug] = useState('')

  async function reload() {
    const [categoryPage, solutionPage, modulePage, guidePage, featurePage] = await Promise.all([
      categoriesController.get(),
      solutionsController.get(),
      modulesController.get(),
      guidesController.get(),
      featuresController.get(),
    ])
    setCategories(categoryPage.data)
    setSolutions(solutionPage.data)
    setModules(modulePage.data)
    setGuides(guidePage.data)
    setFeatures(featurePage.data)
  }

  useEffect(() => {
    void reload().catch((caught: unknown) => {
      setError(caught instanceof ApiError ? caught.message : t('loadFailed'))
    })
  }, [t])

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '')
    if (!hash) return
    requestAnimationFrame(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [categories, solutions, modules, guides, features])

  async function runCreate(
    key: string,
    event: FormEvent<HTMLFormElement>,
    action: (form: FormData) => Promise<void>,
  ) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setError('')
    setSubmitting(key)
    try {
      await action(data)
      form.reset()
      await reload()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('saveFailed'))
    } finally {
      setSubmitting(null)
    }
  }

  async function onCreateCategory(event: FormEvent<HTMLFormElement>) {
    await runCreate('categories', event, async (form) => {
      await categoriesController.post({
        name: formString(form, 'name'),
        slug: formString(form, 'slug'),
        description: formString(form, 'description'),
      })
    })
  }

  async function onCreateSolution(event: FormEvent<HTMLFormElement>) {
    await runCreate('solutions', event, async (form) => {
      let nextCategoryId = Number(categoryId)
      if (!nextCategoryId) {
        const existing = categories.find((item) => item.slug === 'apps')
        if (existing) {
          nextCategoryId = existing.id
        } else {
          const created = await categoriesController.post({
            name: 'Apps',
            slug: 'apps',
            description: 'Product apps in this help center.',
          })
          nextCategoryId = created.id
        }
      }
      const name = formString(form, 'name')
      await solutionsController.post({
        name,
        names: { en: name },
        slug: formString(form, 'slug') || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        shortName: formString(form, 'shortName') || name.slice(0, 40),
        tagline: formString(form, 'tagline') || name,
        description: formString(form, 'description') || name,
        accent: formString(form, 'accent') || '#04bca6',
        logoUrl: formString(form, 'logoUrl') || logoUrl,
        categoryId: nextCategoryId,
      })
      setCategoryId('')
      setLogoUrl('')
      setSolutionSlug('')
    })
  }

  async function onCreateModule(event: FormEvent<HTMLFormElement>) {
    await runCreate('modules', event, async (form) => {
      await modulesController.post({
        slug: formString(form, 'slug'),
        title: formString(form, 'title'),
        description: formString(form, 'description'),
        icon: formString(form, 'icon') || 'box',
        color: formString(form, 'color') || '#04bca6',
        solutionId: Number(solutionId),
        order: Number(formString(form, 'order') || 0),
      })
      setSolutionId('')
    })
  }

  async function onCreateGuide(event: FormEvent<HTMLFormElement>) {
    await runCreate('guides', event, async (form) => {
      await guidesController.post({
        slug: formString(form, 'slug'),
        moduleId: Number(moduleId),
        title: formString(form, 'title'),
        description: formString(form, 'description'),
        content: formString(form, 'content'),
        steps: [],
        tags: [],
        estimatedMinutes: Number(formString(form, 'minutes') || 5),
        difficulty: 'beginner',
      })
      setModuleId('')
    })
  }

  async function onCreateFeature(event: FormEvent<HTMLFormElement>) {
    await runCreate('features', event, async (form) => {
      await featuresController.post({
        slug: formString(form, 'slug'),
        moduleId: Number(moduleId),
        title: formString(form, 'title'),
        shortDescription: formString(form, 'shortDescription'),
        overview: formString(form, 'overview'),
        outcomes: [],
        steps: [],
        tags: [],
        estimatedMinutes: Number(formString(form, 'minutes') || 5),
        difficulty: 'beginner',
      })
      setModuleId('')
    })
  }

  const sections: CatalogSection[] = [
    {
      key: 'categories',
      title: 'categories',
      submit: 'addCategory',
      onSubmit: onCreateCategory,
      fields: [
        { kind: 'text', id: 'category-name', name: 'name', label: 'name', input: 'input' },
        { kind: 'text', id: 'category-slug', name: 'slug', label: 'slug', input: 'input' },
        {
          kind: 'text',
          id: 'category-description',
          name: 'description',
          label: 'description',
          input: 'textarea',
          wide: true,
        },
      ],
      items: categories.map((item) => ({ id: item.id, text: `${item.name} (${item.slug})` })),
    },
    {
      key: 'solutions',
      title: 'solutions',
      submit: 'addSolution',
      onSubmit: onCreateSolution,
      fields: [
        { kind: 'text', id: 'solution-name', name: 'name', label: 'name', input: 'input' },
        {
          kind: 'text',
          id: 'solution-slug',
          name: 'slug',
          label: 'accessSlug',
          input: 'input',
          value: solutionSlug,
          onChange: setSolutionSlug,
        },
        {
          kind: 'upload',
          id: 'solution-logo',
          name: 'logoUrl',
          label: 'logo',
          mediaKind: 'image',
          appSlug: solutionSlug,
          value: logoUrl,
          onChange: setLogoUrl,
        },
        {
          kind: 'text',
          id: 'solution-accent',
          name: 'accent',
          label: 'accent',
          input: 'input',
          defaultValue: '#04bca6',
        },
        {
          kind: 'select',
          id: 'solution-category',
          label: 'category',
          value: categoryId,
          onValueChange: setCategoryId,
          options: categories,
        },
      ],
      items: solutions.map((item) => ({ id: item.id, text: `${item.name} — aumet-help/${item.slug}` })),
    },
    {
      key: 'modules',
      title: 'modules',
      submit: 'addModule',
      onSubmit: onCreateModule,
      fields: [
        { kind: 'text', id: 'module-title', name: 'title', label: 'titleLabel', input: 'input' },
        { kind: 'text', id: 'module-slug', name: 'slug', label: 'slug', input: 'input' },
        {
          kind: 'text',
          id: 'module-description',
          name: 'description',
          label: 'description',
          input: 'textarea',
          wide: true,
        },
        {
          kind: 'select',
          id: 'module-solution',
          label: 'solution',
          value: solutionId,
          onValueChange: setSolutionId,
          options: solutions,
        },
        {
          kind: 'text',
          id: 'module-order',
          name: 'order',
          label: 'order',
          input: 'input',
          type: 'number',
          defaultValue: '0',
        },
        { kind: 'hidden', name: 'icon', value: 'box' },
        { kind: 'hidden', name: 'color', value: '#04bca6' },
      ],
      items: modules.map((item) => ({ id: item.id, text: `${item.title} (${item.slug})` })),
    },
    {
      key: 'guides',
      title: 'guides',
      submit: 'addGuide',
      onSubmit: onCreateGuide,
      fields: [
        { kind: 'text', id: 'guide-title', name: 'title', label: 'titleLabel', input: 'input' },
        { kind: 'text', id: 'guide-slug', name: 'slug', label: 'slug', input: 'input' },
        {
          kind: 'select',
          id: 'guide-module',
          label: 'module',
          value: moduleId,
          onValueChange: setModuleId,
          options: modules.map((item) => ({ id: item.id, name: item.title })),
        },
        {
          kind: 'text',
          id: 'guide-description',
          name: 'description',
          label: 'description',
          input: 'textarea',
          wide: true,
        },
        {
          kind: 'text',
          id: 'guide-content',
          name: 'content',
          label: 'content',
          input: 'textarea',
          wide: true,
        },
        {
          kind: 'text',
          id: 'guide-minutes',
          name: 'minutes',
          label: 'minutes',
          input: 'input',
          type: 'number',
          defaultValue: '5',
        },
      ],
      items: guides.map((item) => ({ id: item.id, text: `${item.title} (${item.slug})` })),
    },
    {
      key: 'features',
      title: 'features',
      submit: 'addFeature',
      onSubmit: onCreateFeature,
      fields: [
        { kind: 'text', id: 'feature-title', name: 'title', label: 'titleLabel', input: 'input' },
        { kind: 'text', id: 'feature-slug', name: 'slug', label: 'slug', input: 'input' },
        {
          kind: 'select',
          id: 'feature-module',
          label: 'module',
          value: moduleId,
          onValueChange: setModuleId,
          options: modules.map((item) => ({ id: item.id, name: item.title })),
        },
        {
          kind: 'text',
          id: 'feature-short',
          name: 'shortDescription',
          label: 'shortDescription',
          input: 'textarea',
          wide: true,
        },
        {
          kind: 'text',
          id: 'feature-overview',
          name: 'overview',
          label: 'overview',
          input: 'textarea',
          wide: true,
        },
        {
          kind: 'text',
          id: 'feature-minutes',
          name: 'minutes',
          label: 'minutes',
          input: 'input',
          type: 'number',
          defaultValue: '5',
        },
      ],
      items: features.map((item) => ({ id: item.id, text: `${item.title} (${item.slug})` })),
    },
  ]

  return (
    <div className="space-y-8">
      {error ? <p className="app-error">{error}</p> : null}
      {sections.map((section) => (
        <BaseCard key={section.key} id={section.key} className="scroll-mt-24">
          <BaseCardHeader>
            <BaseCardTitle>{t(section.title)}</BaseCardTitle>
          </BaseCardHeader>
          <BaseCardContent>
            <form className="app-form-grid" onSubmit={(event) => void section.onSubmit(event)}>
              {section.fields.map((field) => (
                <CatalogFieldControl
                  key={field.kind === 'hidden' ? field.name : field.id}
                  field={field}
                  t={t}
                />
              ))}
              <BaseButton type="submit" className="w-full sm:col-span-2 sm:w-auto" loading={submitting === section.key}>
                {t(section.submit)}
              </BaseButton>
            </form>
            <ul className="mt-4 space-y-2 text-sm">
              {section.items.map((item) => (
                <BasePanelRow key={item.id}>{item.text}</BasePanelRow>
              ))}
            </ul>
          </BaseCardContent>
        </BaseCard>
      ))}
    </div>
  )
}
