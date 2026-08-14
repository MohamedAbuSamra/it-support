import { describe, expect, it } from 'vitest'
import { postgresConnectionString } from './postgres-url.js'

const neonStyle = 'postgresql://help:secret@db.example.com/help?sslmode=require'

describe('postgresConnectionString', () => {
  it('uses verify-full so pg does not warn about sslmode=require', () => {
    expect(postgresConnectionString(neonStyle, { ssl: true, rejectUnauthorized: true })).toBe(
      'postgresql://help:secret@db.example.com/help?sslmode=verify-full',
    )
  })

  it('keeps libpq require semantics when cert verification is off', () => {
    expect(postgresConnectionString(neonStyle, { ssl: true, rejectUnauthorized: false })).toBe(
      'postgresql://help:secret@db.example.com/help?sslmode=require&uselibpqcompat=true',
    )
  })

  it('strips sslmode when SSL is disabled', () => {
    expect(postgresConnectionString(neonStyle, { ssl: false, rejectUnauthorized: true })).toBe(
      'postgresql://help:secret@db.example.com/help',
    )
  })
})
