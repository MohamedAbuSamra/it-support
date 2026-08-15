import { describe, expect, it } from 'vitest'
import { toIsoDate, toIsoDateTime } from './time.js'

describe('time helpers', () => {
  it('keeps calendar dates as YYYY-MM-DD', () => {
    expect(toIsoDate(new Date('2026-08-15T09:30:00.000Z'))).toBe('2026-08-15')
  })

  it('keeps a full timestamp for release stamps', () => {
    expect(toIsoDateTime(new Date('2026-08-15T09:30:00.000Z'))).toBe('2026-08-15T09:30:00.000Z')
    expect(toIsoDateTime(null)).toBeNull()
  })
})
