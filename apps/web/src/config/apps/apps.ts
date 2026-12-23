/** Public access path prefix shown next to app slugs (it-support/{slug}). */
export const APP_ACCESS_PREFIX = 'it-support'

export function appAccessPath(slug: string): string {
  return `${APP_ACCESS_PREFIX}/${slug}`
}

export function appGettingStartedPath(appSlug: string, articleSlug?: string): string {
  const base = `/apps/${appSlug}/getting-started`
  return articleSlug ? `${base}/${articleSlug}` : base
}
