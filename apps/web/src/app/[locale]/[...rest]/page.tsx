import { getLocale } from 'next-intl/server'
import { redirect } from '@/i18n/navigation'

export default async function UnknownRoutePage() {
  redirect({ href: '/', locale: await getLocale() })
}
