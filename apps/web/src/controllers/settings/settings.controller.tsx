import { getLocale } from 'next-intl/server'
import { sessionController } from '@/controllers/auth'
import { redirect } from '@/i18n/navigation'
import { SettingsView } from '@/views/settings'

export async function settingsController() {
  const locale = await getLocale()
  const user = await sessionController.get()
  if (!user || (user.role !== 'admin' && user.role !== 'content')) {
    redirect({ href: '/login', locale })
    return null
  }
  return <SettingsView name={user.name} />
}
