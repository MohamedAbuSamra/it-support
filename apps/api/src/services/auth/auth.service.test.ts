import { describe, expect, it, vi } from 'vitest'
import { HttpError } from '../../infrastructure/http/index.js'
import type { SessionRepository } from '../../repositories/auth/index.js'
import type { UserRepository, UserRow } from '../../repositories/auth/index.js'
import { createAuthService } from './auth.service.js'
import { hashPassword } from '../../infrastructure/crypto/index.js'

function userRow(overrides: Partial<UserRow> = {}): UserRow {
  return {
    id: 1,
    name: 'Samra',
    email: 'samra@example.com',
    passwordHash: null,
    role: 'admin',
    createdAt: new Date('2026-01-01'),
    ...overrides,
  }
}

describe('createAuthService', () => {
  it('asks a user without a password to create one', async () => {
    const users = {
      findByEmail: vi.fn().mockResolvedValue(userRow()),
      findById: vi.fn(),
      insert: vi.fn(),
      setPasswordIfEmpty: vi.fn(),
      countByRole: vi.fn(),
    } satisfies UserRepository
    const sessions = {
      findByTokenHash: vi.fn(),
      insert: vi.fn(),
      deleteByTokenHash: vi.fn(),
    } satisfies SessionRepository
    const auth = createAuthService({ users, sessions })
    await expect(auth.challenge('samra@example.com')).resolves.toEqual({
      next: 'createPassword',
      name: 'Samra',
      email: 'samra@example.com',
    })
  })

  it('asks a user with a password to sign in', async () => {
    const users = {
      findByEmail: vi.fn().mockResolvedValue(userRow({ passwordHash: 'salt:hash' })),
      findById: vi.fn(),
      insert: vi.fn(),
      setPasswordIfEmpty: vi.fn(),
      countByRole: vi.fn(),
    } satisfies UserRepository
    const sessions = {
      findByTokenHash: vi.fn(),
      insert: vi.fn(),
      deleteByTokenHash: vi.fn(),
    } satisfies SessionRepository
    const auth = createAuthService({ users, sessions })
    await expect(auth.challenge('samra@example.com')).resolves.toMatchObject({ next: 'login' })
  })

  it('rejects an unknown email', async () => {
    const users = {
      findByEmail: vi.fn().mockResolvedValue(undefined),
      findById: vi.fn(),
      insert: vi.fn(),
      setPasswordIfEmpty: vi.fn(),
      countByRole: vi.fn(),
    } satisfies UserRepository
    const sessions = {
      findByTokenHash: vi.fn(),
      insert: vi.fn(),
      deleteByTokenHash: vi.fn(),
    } satisfies SessionRepository
    const auth = createAuthService({ users, sessions })
    await expect(auth.challenge('missing@example.com')).rejects.toMatchObject({ statusCode: 404, code: 'not_found' })
  })

  it('stores the first password and opens a session', async () => {
    const row = userRow()
    const users = {
      findByEmail: vi.fn().mockResolvedValue(row),
      findById: vi.fn(),
      insert: vi.fn(),
      setPasswordIfEmpty: vi.fn().mockResolvedValue(true),
      countByRole: vi.fn(),
    } satisfies UserRepository
    const sessions = {
      findByTokenHash: vi.fn(),
      insert: vi.fn().mockResolvedValue(undefined),
      deleteByTokenHash: vi.fn(),
    } satisfies SessionRepository
    const auth = createAuthService({ users, sessions })
    const result = await auth.login('samra@example.com', 'secret123')
    expect(result.user.email).toBe('samra@example.com')
    expect(users.setPasswordIfEmpty).toHaveBeenCalledOnce()
    expect(sessions.insert).toHaveBeenCalledOnce()
  })

  it('signs in when the stored password matches', async () => {
    const passwordHash = await hashPassword('secret123')
    const users = {
      findByEmail: vi.fn().mockResolvedValue(userRow({ passwordHash })),
      findById: vi.fn(),
      insert: vi.fn(),
      setPasswordIfEmpty: vi.fn(),
      countByRole: vi.fn(),
    } satisfies UserRepository
    const sessions = {
      findByTokenHash: vi.fn(),
      insert: vi.fn().mockResolvedValue(undefined),
      deleteByTokenHash: vi.fn(),
    } satisfies SessionRepository
    const auth = createAuthService({ users, sessions })
    const result = await auth.login('samra@example.com', 'secret123')
    expect(result.user.name).toBe('Samra')
    expect(users.setPasswordIfEmpty).not.toHaveBeenCalled()
    expect(sessions.insert).toHaveBeenCalledOnce()
  })

  it('rejects a wrong password', async () => {
    const passwordHash = await hashPassword('secret123')
    const users = {
      findByEmail: vi.fn().mockResolvedValue(userRow({ passwordHash })),
      findById: vi.fn(),
      insert: vi.fn(),
      setPasswordIfEmpty: vi.fn(),
      countByRole: vi.fn(),
    } satisfies UserRepository
    const sessions = {
      findByTokenHash: vi.fn(),
      insert: vi.fn(),
      deleteByTokenHash: vi.fn(),
    } satisfies SessionRepository
    const auth = createAuthService({ users, sessions })
    await expect(auth.login('samra@example.com', 'wrongpass')).rejects.toBeInstanceOf(HttpError)
    expect(sessions.insert).not.toHaveBeenCalled()
  })

  it('registers a content writer', async () => {
    const users = {
      findByEmail: vi.fn().mockResolvedValue(undefined),
      findById: vi.fn(),
      insert: vi.fn().mockResolvedValue(userRow({ role: 'content', passwordHash: 'hash' })),
      setPasswordIfEmpty: vi.fn(),
      countByRole: vi.fn(),
    } satisfies UserRepository
    const sessions = {
      findByTokenHash: vi.fn(),
      insert: vi.fn().mockResolvedValue(undefined),
      deleteByTokenHash: vi.fn(),
    } satisfies SessionRepository
    const auth = createAuthService({ users, sessions })
    const result = await auth.registerContent({
      name: 'Support',
      email: 'support@example.com',
      password: 'secret123',
    })
    expect(result.user.role).toBe('content')
    expect(users.insert).toHaveBeenCalledOnce()
  })

  it('blocks a second admin registration', async () => {
    const users = {
      findByEmail: vi.fn(),
      findById: vi.fn(),
      insert: vi.fn(),
      setPasswordIfEmpty: vi.fn(),
      countByRole: vi.fn().mockResolvedValue(1),
    } satisfies UserRepository
    const sessions = {
      findByTokenHash: vi.fn(),
      insert: vi.fn(),
      deleteByTokenHash: vi.fn(),
    } satisfies SessionRepository
    const auth = createAuthService({ users, sessions })
    await expect(
      auth.registerFirstAdmin({ name: 'Other', email: 'other@example.com', password: 'secret123' }),
    ).rejects.toMatchObject({ statusCode: 404 })
    expect(users.insert).not.toHaveBeenCalled()
  })
})
