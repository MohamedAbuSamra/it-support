import type { AccessLevel } from '@/config/access'

export interface RouteController {
  pattern: string
  access: AccessLevel
}

/**
 * Route controllers — first matching rule wins.
 * Put specific private/admin rules above public catch-alls.
 */
export const routeControllers: RouteController[] = [
  { pattern: '/settings', access: 'admin' },
  { pattern: '/settings/*', access: 'admin' },
  { pattern: '/', access: 'public' },
  { pattern: '/*', access: 'public' },
]

export function matchRoutePattern(pathname: string, pattern: string): boolean {
  if (pattern.endsWith('/*')) {
    const base = pattern.slice(0, -2)
    return pathname === base || pathname.startsWith(`${base}/`)
  }
  return pathname === pattern
}

export function getAccessForPath(pathname: string): AccessLevel {
  const hit = routeControllers.find((rule) => matchRoutePattern(pathname, rule.pattern))
  return hit?.access ?? 'public'
}

export function stripLocale(pathname: string, locales: readonly string[]): string {
  const parts = pathname.split('/').filter(Boolean)
  if (parts.length === 0) return '/'
  if (locales.includes(parts[0]!)) {
    const rest = parts.slice(1).join('/')
    return rest ? `/${rest}` : '/'
  }
  return pathname.startsWith('/') ? pathname : `/${pathname}`
}
