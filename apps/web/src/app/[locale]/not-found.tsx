import { getLocale } from 'next-intl/server'
import { redirect } from '@/i18n/navigation'

export default async function LocaleNotFound() {
  redirect({ href: '/', locale: await getLocale() })
}
