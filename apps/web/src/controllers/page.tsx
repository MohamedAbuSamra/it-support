import { setRequestLocale } from 'next-intl/server'
import type { ReactNode } from 'react'
import { CollectionRoute } from '@/controllers/collection.controller'
import type { CollectionKey } from '@/views/EmptyCollectionView'

export async function renderLocalized(
  params: Promise<{ locale: string }>,
  view: () => ReactNode | Promise<ReactNode>,
): Promise<ReactNode> {
  const { locale } = await params
  setRequestLocale(locale)
  return view()
}

export async function renderCollection(
  params: Promise<{ locale: string; slug?: string }>,
  collection: CollectionKey,
): Promise<ReactNode> {
  const { locale, slug } = await params
  setRequestLocale(locale)
  return <CollectionRoute collection={collection} slug={slug} />
}
