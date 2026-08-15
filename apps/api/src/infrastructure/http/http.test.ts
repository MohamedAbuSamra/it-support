import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { HttpError, parseSchema } from './http.js'
import { hashToken } from '../crypto/index.js'

describe('parseSchema', () => {
  it('maps zod issues to field errors', () => {
    const schema = z.object({ slug: z.string().min(1) })
    try {
      parseSchema(schema, { slug: '' })
      throw new Error('expected invalid body')
    } catch (error) {
      expect(error).toBeInstanceOf(HttpError)
      const httpError = error as HttpError
      expect(httpError.statusCode).toBe(400)
      expect(httpError.fields?.slug?.length).toBeGreaterThan(0)
    }
  })
})

describe('hashToken', () => {
  it('returns a stable sha256 hex digest', () => {
    const first = hashToken('session-token')
    const second = hashToken('session-token')
    expect(first).toBe(second)
    expect(first).toHaveLength(64)
    expect(first).not.toBe('session-token')
  })
})
