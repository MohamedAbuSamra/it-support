import { describe, expect, it } from 'vitest'
import {
  canonicalLocaleText,
  localeTextMapFromWrite,
  localizedText,
  parseLocaleTextMap,
} from '@aumet-help/shared'

describe('locale text map', () => {
  it('parses { en, ar, fr } objects and drops blanks', () => {
    expect(
      parseLocaleTextMap({ en: 'Pulse', ar: ' نبض ', fr: '', extra: 1 }),
    ).toEqual({ en: 'Pulse', ar: 'نبض' })
  })

  it('uses the current locale, then English, then any value', () => {
    const names = { en: 'Pulse', ar: 'نبض', fr: 'Pulse FR' }
    expect(localizedText(names, 'ar')).toBe('نبض')
    expect(localizedText(names, 'fr')).toBe('Pulse FR')
    expect(localizedText({ ar: 'نبض' }, 'en')).toBe('نبض')
    expect(canonicalLocaleText(names)).toBe('Pulse')
  })

  it('fills English from a fallback string when the map is empty', () => {
    expect(localeTextMapFromWrite({}, 'Pulse')).toEqual({ en: 'Pulse' })
    expect(localeTextMapFromWrite({ ar: 'نبض' }, 'Pulse')).toEqual({ ar: 'نبض' })
  })
})
