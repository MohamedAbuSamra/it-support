import { localStore, storageKey } from '@/storage'

export type ThemeMode = 'light' | 'dark'

export const themeModeKey = storageKey('theme', 'mode')

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark'
}

export function readThemeMode(): ThemeMode | null {
  return localStore.get(themeModeKey, isThemeMode)
}

export function writeThemeMode(mode: ThemeMode): void {
  localStore.set(themeModeKey, mode)
}

export function systemThemeMode(): ThemeMode {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function resolveThemeMode(stored: ThemeMode | null): ThemeMode {
  return stored ?? systemThemeMode()
}

export function applyThemeMode(mode: ThemeMode): void {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('dark', mode === 'dark')
  document.documentElement.style.colorScheme = mode
}

export function themeBootScript(): string {
  return `(function(){try{var key=${JSON.stringify(themeModeKey)};var raw=localStorage.getItem(key);var mode=null;if(raw){var parsed=JSON.parse(raw);if(parsed==='light'||parsed==='dark')mode=parsed;}if(!mode)mode=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';var root=document.documentElement;root.classList.toggle('dark',mode==='dark');root.style.colorScheme=mode;}catch(e){}})();`
}
