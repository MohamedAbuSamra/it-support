import type { Metadata } from 'next'
import { IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import { redirect } from 'next/navigation'
import Script from 'next/script'
import { AppProviders } from '@/providers/app'
import { localeDirection, localeHref, routing, type AppLocale } from '@/i18n/routing'
import { layoutController } from '@/controllers/layout'
import { themeController } from '@/controllers/theme'

/** Latin (EN + FR accents) — same family as Arabic for visual rhythm. */
const plexSans = IBM_Plex_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex',
  display: 'swap',
})

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex-arabic',
  display: 'swap',
})

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export const metadata: Metadata = {
  icons: {
    icon: '/aumet-logo.png',
    apple: '/aumet-logo.png',
  },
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
  if (!routing.locales.includes(locale as AppLocale)) redirect(localeHref(routing.defaultLocale))

  setRequestLocale(locale)
  const [messages, { role, languages }] = await Promise.all([getMessages(), layoutController()])

  if (!languages.some((item) => item.code === locale)) {
    const fallback = languages[0]?.code ?? routing.defaultLocale
    redirect(localeHref(fallback))
  }

  const dir = localeDirection[locale as AppLocale]
  const isArabic = locale === 'ar'

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning data-scroll-behavior="smooth">
      <body className={`${plexSans.variable} ${plexArabic.variable} ${isArabic ? 'font-arabic' : 'font-latin'}`}>
        <Script
          id="aumet-theme"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeController.bootScript() }}
        />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AppProviders role={role} languages={languages}>
            {children}
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
