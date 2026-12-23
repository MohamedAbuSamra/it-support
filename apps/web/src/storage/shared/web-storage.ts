export type WebStorageKind = 'session' | 'local'

function browserStorage(kind: WebStorageKind): Storage | null {
  if (typeof window === 'undefined') return null
  try {
    return kind === 'session' ? window.sessionStorage : window.localStorage
  } catch {
    return null
  }
}

export function readJson<T>(
  kind: WebStorageKind,
  key: string,
  isValid: (value: unknown) => value is T,
): T | null {
  const storage = browserStorage(kind)
  if (!storage) return null
  try {
    const raw = storage.getItem(key)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isValid(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function writeJson(kind: WebStorageKind, key: string, value: unknown): void {
  const storage = browserStorage(kind)
  if (!storage) return
  try {
    storage.setItem(key, JSON.stringify(value))
  } catch {
    /* quota / private mode */
  }
}

export function removeItem(kind: WebStorageKind, key: string): void {
  const storage = browserStorage(kind)
  if (!storage) return
  try {
    storage.removeItem(key)
  } catch {
    /* private mode */
  }
}

export function createWebStore(kind: WebStorageKind) {
  return {
    get<T>(key: string, isValid: (value: unknown) => value is T): T | null {
      return readJson(kind, key, isValid)
    },
    set(key: string, value: unknown): void {
      writeJson(kind, key, value)
    },
    remove(key: string): void {
      removeItem(kind, key)
    },
    async remember<T>(
      key: string,
      isValid: (value: unknown) => value is T,
      load: () => Promise<T>,
    ): Promise<T> {
      const cached = readJson(kind, key, isValid)
      if (cached !== null) return cached
      const value = await load()
      writeJson(kind, key, value)
      return value
    },
  }
}

export function storageKey(feature: string, name: string): string {
  return `itSupport.${feature}.${name}`
}
