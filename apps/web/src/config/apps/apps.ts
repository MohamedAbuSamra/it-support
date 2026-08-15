/** Public access path prefix shown next to app slugs (aumet-help/{slug}). */
export const APP_ACCESS_PREFIX = 'aumet-help'

export function appAccessPath(slug: string): string {
  return `${APP_ACCESS_PREFIX}/${slug}`
}

export function appGettingStartedPath(appSlug: string, articleSlug?: string): string {
  const base = `/apps/${appSlug}/getting-started`
  return articleSlug ? `${base}/${articleSlug}` : base
}
