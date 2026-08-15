import { describe, expect, it } from 'vitest'
import { timestampFields } from './columns.js'

describe('timestampFields', () => {
  it('declares created, updated, and deleted columns', () => {
    const fields = timestampFields()
    expect(fields.createdAt.allowNull).toBe(false)
    expect(fields.updatedAt.allowNull).toBe(false)
    expect(fields.deletedAt.allowNull).toBe(true)
  })
})
