import { getLocale } from 'next-intl/server'
import { sessionController } from '@/controllers/session.controller'
import { redirect } from '@/i18n/navigation'
import { AdminView } from '@/views/admin/AdminView'

export async function adminController() {
  const locale = await getLocale()
  const user = await sessionController.get()
  if (!user || (user.role !== 'admin' && user.role !== 'content')) {
    redirect({ href: '/login', locale })
    return null
  }
  return <AdminView name={user.name} />
}
