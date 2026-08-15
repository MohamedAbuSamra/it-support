import { getTranslations } from 'next-intl/server'
import { BasePageHeader } from '@/components/base'
import { AdminCatalogPanel } from '@/views/admin/AdminCatalogPanel'
import { AdminLanguagesPanel } from '@/views/admin/AdminLanguagesPanel'

export async function AdminView({ name }: { name: string }) {
  const t = await getTranslations('admin')

  return (
    <div className="space-y-8">
      <BasePageHeader title={t('title')} description={t('signedInAs', { name })} />
      <AdminLanguagesPanel />
      <AdminCatalogPanel />
    </div>
  )
}
