export type AccessLevel = 'public' | 'private' | 'admin'
export type UserRole = 'admin' | 'content'
export type ContentType = 'feature' | 'guide' | 'video' | 'module' | 'release'
export type Difficulty = 'beginner' | 'intermediate' | 'advanced'

export const SESSION_COOKIE = 'aumet_help_session'

export const apiPaths = {
  session: '/v1/sessions',
  sessionChallenges: '/v1/session-challenges',
  me: '/v1/sessions/me',
  registrations: '/v1/registrations',
  adminRegistrations: '/v1/admin-registrations',
  catalog: '/v1/catalog',
  search: '/v1/search',
  solutions: '/v1/solutions',
  modules: '/v1/modules',
  features: '/v1/features',
  guides: '/v1/guides',
  videos: '/v1/videos',
  releaseNotes: '/v1/release-notes',
  categories: '/v1/categories',
  languages: '/v1/languages',
  uploads: '/v1/uploads',
  media: '/v1/media',
} as const

/** Public path for an uploaded object key (proxied when the bucket is private). */
export function mediaPath(key: string): string {
  const normalized = key.replace(/^\/+/, '')
  return `${apiPaths.media}/${normalized.split('/').map(encodeURIComponent).join('/')}`
}

export type EntityId = number

export function resourcePath(basePath: string, id: EntityId | string): string {
  return `${basePath}/${id}`
}

export interface SearchResponse {
  results: SearchResult[]
}

export interface SessionResponse {
  user: SessionUser
}

export const defaultPageSize = 20
export const maxPageSize = 100

export interface PageMeta {
  page: number
  limit: number
  total: number
}

export interface Page<T> {
  data: T[]
  meta: PageMeta
}

export interface Solution {
  id: EntityId
  name: string
  names: Record<string, string>
  slug: string
  shortName: string
  tagline: string
  description: string
  accent: string
  logoUrl: string
  categoryId: EntityId | null
  category: string
}

/** Locale code → translated string, e.g. `{ en: "Pulse", ar: "نبض", fr: "Pulse" }`. */
export function parseLocaleNameMap(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const next: Record<string, string> = {}
  for (const [code, name] of Object.entries(value as Record<string, unknown>)) {
    if (typeof name !== 'string') continue
    const trimmed = name.trim()
    if (!trimmed) continue
    next[code] = trimmed
  }
  return next
}

export function canonicalSolutionName(names: Record<string, string>, fallback = ''): string {
  return names.en?.trim() || Object.values(names).find(Boolean) || fallback
}

export function localizedSolutionName(
  names: Record<string, string> | undefined,
  locale: string,
  fallback = '',
): string {
  const map = names ?? {}
  return map[locale]?.trim() || canonicalSolutionName(map, fallback)
}

export interface Module {
  id: EntityId
  slug: string
  title: string
  description: string
  icon: string
  color: string
  solutionId: EntityId
  order: number
}

export interface GuideStep {
  id: EntityId
  title: string
  description: string
}

export interface Feature {
  id: EntityId
  slug: string
  moduleId: EntityId
  solutionId: EntityId
  title: string
  shortDescription: string
  overview: string
  outcomes: string[]
  steps: GuideStep[]
  tags: string[]
  estimatedMinutes: number
  difficulty: Difficulty
  updatedAt: string
}

export interface Guide {
  id: EntityId
  slug: string
  moduleId: EntityId
  solutionId: EntityId
  title: string
  description: string
  content: string
  steps: GuideStep[]
  tags: string[]
  estimatedMinutes: number
  difficulty: Difficulty
  updatedAt: string
}

export interface Video {
  id: EntityId
  slug: string
  moduleId: EntityId
  solutionId: EntityId
  title: string
  description: string
  thumbnail: string
  videoUrl: string
  durationMinutes: number
  difficulty: Difficulty
  tags: string[]
  updatedAt: string
}

export interface ReleaseNote {
  id: EntityId
  slug: string
  solutionId: EntityId
  version: string
  title: string
  summary: string
  highlights: string[]
  body: string
  tags: string[]
  estimatedMinutes: number
  publishedAt: string
}

export interface Category {
  id: EntityId
  name: string
  slug: string
  description: string
}

export type LocaleDirection = 'ltr' | 'rtl'

export interface Language {
  id: EntityId
  code: string
  label: string
  direction: LocaleDirection
  enabled: boolean
  sortOrder: number
}

export type LanguageEnabledWrite = {
  enabled: boolean
}

export interface SearchResult {
  id: EntityId
  type: ContentType
  title: string
  description: string
  slug: string
  href: string
}

export interface Catalog {
  solutions: Solution[]
  modules: Module[]
  features: Feature[]
  guides: Guide[]
  videos: Video[]
  releaseNotes: ReleaseNote[]
  categories: Category[]
}

export interface SessionChallenge {
  next: 'createPassword' | 'login'
  name: string
  email: string
}

export interface SessionUser {
  id: EntityId
  name: string
  email: string
  role: UserRole
}

export interface ApiErrorBody {
  error: {
    code: string
    message: string
    fields?: Record<string, string[]>
    requestId?: string
  }
}

export type UploadKind = 'image' | 'video'

export interface UploadResponse {
  url: string
  key: string
  contentType: string
  size: number
  kind: UploadKind
}

export type SolutionWrite = Omit<Solution, 'id' | 'category'>
export type ModuleWrite = Omit<Module, 'id'>
export type CategoryWrite = Omit<Category, 'id'>
export type FeatureWrite = Omit<Feature, 'id' | 'updatedAt' | 'solutionId' | 'steps'> & {
  steps: Array<Omit<GuideStep, 'id'> & { id?: EntityId }>
}
export type GuideWrite = Omit<Guide, 'id' | 'updatedAt' | 'solutionId' | 'steps'> & {
  steps: Array<Omit<GuideStep, 'id'> & { id?: EntityId }>
}
export type VideoWrite = Omit<Video, 'id' | 'updatedAt' | 'solutionId'>
export type ReleaseNoteWrite = Omit<ReleaseNote, 'id'>

export function emptyCatalog(): Catalog {
  return {
    solutions: [],
    modules: [],
    features: [],
    guides: [],
    videos: [],
    releaseNotes: [],
    categories: [],
  }
}
