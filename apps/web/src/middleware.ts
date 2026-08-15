import createMiddleware from 'next-intl/middleware'
import { NextRequest, NextResponse } from 'next/server'
import { SESSION_COOKIE } from '@aumet-help/shared'
import { getAccessForPath, stripLocale } from '@/config/routes'
import { localeHref, routing } from '@/i18n/routing'

const intlMiddleware = createMiddleware(routing)

function loginRedirect(request: NextRequest, path: string, reason: string) {
  const locale =
    routing.locales.find(
      (item) =>
        request.nextUrl.pathname === `/${item}` || request.nextUrl.pathname.startsWith(`/${item}/`),
    ) ?? routing.defaultLocale
  const loginUrl = new URL(localeHref(locale, '/login'), request.url)
  loginUrl.searchParams.set('from', path)
  loginUrl.searchParams.set('reason', reason)
  return NextResponse.redirect(loginUrl)
}

export default async function middleware(request: NextRequest) {
  const path = stripLocale(request.nextUrl.pathname, routing.locales)
  const access = getAccessForPath(path)
  const token = request.cookies.get(SESSION_COOKIE)?.value

  if (access !== 'public' && !token) {
    return loginRedirect(request, path, access)
  }

  return intlMiddleware(request)
}

export const config = {
  matcher: ['/', '/(ar|en|fr)/:path*', '/((?!_next|_vercel|v1|health|favicon.ico|icon|.*\\..*).*)'],
}
