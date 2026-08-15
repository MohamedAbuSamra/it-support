import {
  applyThemeMode,
  readThemeMode,
  resolveThemeMode,
  systemThemeMode,
  themeBootScript,
  writeThemeMode,
  type ThemeMode,
} from '@/models/theme'

export const themeController = {
  read: readThemeMode,
  write: writeThemeMode,
  system: systemThemeMode,
  resolve: resolveThemeMode,
  apply: applyThemeMode,
  bootScript: themeBootScript,
}

export type { ThemeMode }
