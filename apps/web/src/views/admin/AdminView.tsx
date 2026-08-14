import { getTranslations } from 'next-intl/server'
import { BasePageHeader } from '@/components/base'
import { AdminCatalogPanel } from '@/views/admin/AdminCatalogPanel'

export async function AdminView({ name }: { name: string }) {
  const t = await getTranslations('admin')

  return (
    <div>
      <BasePageHeader title={t('title')} description={t('signedInAs', { name })} />
      <AdminCatalogPanel />
    </div>
  )
}
