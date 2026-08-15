import { IBM_Plex_Sans_Arabic, Plus_Jakarta_Sans } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import { notFound, redirect } from 'next/navigation'
import { AppProviders } from '@/providers/AppProviders'
import { localeDirection, routing, type AppLocale } from '@/i18n/routing'
import { layoutController } from '@/controllers/layout.controller'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
})

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic-plex',
  display: 'swap',
})

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover' as const,
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!routing.locales.includes(locale as AppLocale)) notFound()

  setRequestLocale(locale)
  const [messages, { role, languages }] = await Promise.all([getMessages(), layoutController()])

  if (!languages.some((item) => item.code === locale)) {
    const fallback = languages[0]?.code ?? routing.defaultLocale
    redirect(`/${fallback}`)
  }

  const dir = localeDirection[locale as AppLocale]

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${jakarta.variable} ${plexArabic.variable}`}
      data-scroll-behavior="smooth"
    >
      <body className={locale === 'ar' ? 'font-arabic' : undefined}>
        <NextIntlClientProvider messages={messages}>
          <AppProviders role={role} languages={languages}>
            {children}
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
