/**
 * Turn stored logo/media URLs into browser-loadable sources.
 * Private S3 objects (and absolute media proxy URLs) become same-origin /v1/media paths.
 */
export function resolveMediaSrc(url: string): string {
  const trimmed = url.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('/v1/media/')) return trimmed
  if (trimmed.startsWith('blob:') || trimmed.startsWith('data:')) return trimmed

  try {
    const parsed = new URL(trimmed, 'http://local.invalid')
    if (parsed.pathname.startsWith('/v1/media/')) {
      return `${parsed.pathname}${parsed.search}`
    }
    const path = parsed.pathname.replace(/^\/+/, '')
    const prefixes = ['it-support/', 'aumet-help/']
    const marker = prefixes
      .map((prefix) => path.indexOf(prefix))
      .filter((index) => index >= 0)
      .sort((a, b) => a - b)[0]
    if (marker !== undefined) {
      const key = path.slice(marker)
      return `/v1/media/${key.split('/').map(encodeURIComponent).join('/')}`
    }
  } catch {
    // Relative or invalid — return as-is
  }

  return trimmed
}
