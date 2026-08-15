export const apiOrigin = process.env.API_ORIGIN ?? 'http://127.0.0.1:4000'

export function apiUrl(path: string): string {
  return `${apiOrigin}${path}`
}
