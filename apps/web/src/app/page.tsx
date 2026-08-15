import { redirect } from 'next/navigation'
import { localeHref, routing } from '@/i18n/routing'

export default function RootPage() {
  redirect(localeHref(routing.defaultLocale))
}
