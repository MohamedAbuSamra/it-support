import { SESSION_COOKIE, type ApiErrorBody } from '@aumet-help/shared'
import { apiUrl } from '@/models/api'

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

const inflight = new Map<string, Promise<unknown>>()

function resolveUrl(path: string): string {
  return typeof window === 'undefined' ? apiUrl(path) : path
}

async function sessionHeaders(): Promise<HeadersInit> {
  if (typeof window !== 'undefined') return {}
  const { cookies } = await import('next/headers')
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  return token ? { cookie: `${SESSION_COOKIE}=${token}` } : {}
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: HttpMethod
    body?: unknown
    fallback?: T
  } = {},
): Promise<T> {
  const method = options.method ?? 'GET'
  if (method === 'GET') {
    const pending = inflight.get(path)
    if (pending) return pending as Promise<T>
  }

  const request = sendRequest<T>(path, method, options)
  if (method === 'GET') {
    inflight.set(path, request)
    void request.finally(() => inflight.delete(path))
  }
  return request
}

async function sendRequest<T>(
  path: string,
  method: HttpMethod,
  options: { body?: unknown; fallback?: T },
): Promise<T> {
  try {
    const headers: Record<string, string> = {}
    Object.assign(headers, await sessionHeaders())
    if (options.body !== undefined) headers['Content-Type'] = 'application/json'

    const response = await fetch(resolveUrl(path), {
      method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      credentials: typeof window === 'undefined' ? 'omit' : 'include',
    })

    if (response.status === 204) return undefined as T
    if (!response.ok) {
      if (options.fallback !== undefined && method === 'GET') return options.fallback
      const payload = (await response.json().catch(() => null)) as ApiErrorBody | null
      throw new ApiError(
        response.status,
        payload?.error.code ?? 'error',
        payload?.error.message ?? 'Request failed',
      )
    }
    return (await response.json()) as T
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (options.fallback !== undefined) return options.fallback
    throw error
  }
}
