'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useTranslations } from 'next-intl'
import {
  categoriesController,
  featuresController,
  guidesController,
  modulesController,
  solutionsController,
} from '@/controllers/resources.controller'
import { ApiError } from '@/models/http'
import type { Category, Feature, Guide, Module, Solution } from '@aumet-help/shared'
import {
  BaseButton,
  BaseCard,
  BaseCardContent,
  BaseCardHeader,
  BaseCardTitle,
  BaseField,
  BaseInput,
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

type CatalogField = TextField | SelectField | HiddenField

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
  const [categoryId, setCategoryId] = useState('')
  const [solutionId, setSolutionId] = useState('')
  const [moduleId, setModuleId] = useState('')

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

  async function onCreateCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError('')
    try {
      await categoriesController.post({
        name: formString(form, 'name'),
        slug: formString(form, 'slug'),
        description: formString(form, 'description'),
      })
      event.currentTarget.reset()
      await reload()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('saveFailed'))
    }
  }

  async function onCreateSolution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError('')
    try {
      await solutionsController.post({
        name: formString(form, 'name'),
        shortName: formString(form, 'shortName'),
        tagline: formString(form, 'tagline'),
        description: formString(form, 'description'),
        accent: formString(form, 'accent') || '#04bca6',
        categoryId: Number(categoryId),
      })
      event.currentTarget.reset()
      setCategoryId('')
      await reload()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('saveFailed'))
    }
  }

  async function onCreateModule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError('')
    try {
      await modulesController.post({
        slug: formString(form, 'slug'),
        title: formString(form, 'title'),
        description: formString(form, 'description'),
        icon: formString(form, 'icon') || 'box',
        color: formString(form, 'color') || '#04bca6',
        solutionId: Number(solutionId),
        order: Number(formString(form, 'order') || 0),
      })
      event.currentTarget.reset()
      setSolutionId('')
      await reload()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('saveFailed'))
    }
  }

  async function onCreateGuide(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError('')
    try {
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
      event.currentTarget.reset()
      setModuleId('')
      await reload()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('saveFailed'))
    }
  }

  async function onCreateFeature(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError('')
    try {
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
      event.currentTarget.reset()
      setModuleId('')
      await reload()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('saveFailed'))
    }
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
        { kind: 'text', id: 'solution-short', name: 'shortName', label: 'shortName', input: 'input' },
        {
          kind: 'text',
          id: 'solution-tagline',
          name: 'tagline',
          label: 'tagline',
          input: 'input',
          wide: true,
        },
        {
          kind: 'text',
          id: 'solution-description',
          name: 'description',
          label: 'description',
          input: 'textarea',
          wide: true,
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
      items: solutions.map((item) => ({ id: item.id, text: `${item.name} — ${item.category}` })),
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
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {sections.map((section) => (
        <BaseCard key={section.key}>
          <BaseCardHeader>
            <BaseCardTitle>{t(section.title)}</BaseCardTitle>
          </BaseCardHeader>
          <BaseCardContent>
            <form className="grid gap-3 sm:grid-cols-2" onSubmit={(event) => void section.onSubmit(event)}>
              {section.fields.map((field) => (
                <CatalogFieldControl
                  key={field.kind === 'hidden' ? field.name : field.id}
                  field={field}
                  t={t}
                />
              ))}
              <BaseButton type="submit" className="w-full sm:col-span-2 sm:w-auto">
                {t(section.submit)}
              </BaseButton>
            </form>
            <ul className="mt-4 space-y-2 text-sm">
              {section.items.map((item) => (
                <li key={item.id} className="rounded-xl border border-border px-3 py-2">
                  {item.text}
                </li>
              ))}
            </ul>
          </BaseCardContent>
        </BaseCard>
      ))}
    </div>
  )
}
