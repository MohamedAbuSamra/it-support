import { getTranslations } from 'next-intl/server'
import { BasePageHeader } from '@/components/base'
import { LanguagesPanel } from './LanguagesPanel'

export async function SettingsView({ name }: { name: string }) {
  const t = await getTranslations('settings')

  return (
    <div className="space-y-8">
      <BasePageHeader title={t('title')} description={t('signedInAs', { name })} />
      <LanguagesPanel />
    </div>
  )
}
