import { describe, expect, it } from 'vitest'
import {
  canonicalSolutionName,
  localizedSolutionName,
  parseLocaleNameMap,
} from '@aumet-help/shared'

describe('locale name map', () => {
  it('parses { en, ar, fr } objects and drops blanks', () => {
    expect(
      parseLocaleNameMap({ en: 'Pulse', ar: ' نبض ', fr: '', extra: 1 }),
    ).toEqual({ en: 'Pulse', ar: 'نبض' })
  })

  it('uses the current locale, then English, then any name', () => {
    const names = { en: 'Pulse', ar: 'نبض', fr: 'Pulse FR' }
    expect(localizedSolutionName(names, 'ar')).toBe('نبض')
    expect(localizedSolutionName(names, 'fr')).toBe('Pulse FR')
    expect(localizedSolutionName({ ar: 'نبض' }, 'en')).toBe('نبض')
    expect(canonicalSolutionName(names)).toBe('Pulse')
  })
})
