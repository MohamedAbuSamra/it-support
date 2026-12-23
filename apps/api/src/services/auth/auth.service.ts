import type { SessionChallenge, SessionUser, UserRole } from '@it-support/shared'
import { createToken, hashPassword, hashToken, verifyPassword } from '../../infrastructure/crypto/index.js'
import { conflict, HttpError, notFound, unauthorized } from '../../infrastructure/http/index.js'
import { toTimestamp } from '../../infrastructure/time/index.js'
import { withTransaction } from '../../persistence/shared/transaction.js'
import type { SessionRepository } from '../../repositories/auth/index.js'
import type { UserRepository, UserRow } from '../../repositories/auth/index.js'

const dummyPasswordHash = `${'0'.repeat(32)}:${'0'.repeat(128)}`
const SESSION_MS = 1000 * 60 * 60 * 24 * 30

function toSessionUser(user: UserRow): SessionUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role === 'admin' ? 'admin' : 'content',
  }
}

export function createAuthService(deps: { users: UserRepository; sessions: SessionRepository }) {
  async function currentUser(token: string | undefined): Promise<SessionUser | null> {
    if (!token) return null
    const session = await deps.sessions.findByTokenHash(hashToken(token))
    if (!session || toTimestamp(session.expiresAt) < Date.now()) return null
    const user = await deps.users.findById(session.userId)
    if (!user) return null
    return toSessionUser(user)
  }

  async function issueSession(user: UserRow): Promise<{ user: SessionUser; token: string }> {
    const token = createToken()
    await deps.sessions.insert({
      tokenHash: hashToken(token),
      userId: user.id,
      expiresAt: new Date(Date.now() + SESSION_MS),
    })
    return { token, user: toSessionUser(user) }
  }

  return {
    currentUser,

    async challenge(email: string): Promise<SessionChallenge> {
      const user = await deps.users.findByEmail(email.trim().toLowerCase())
      if (!user) notFound('User')
      return {
        next: user.passwordHash ? 'login' : 'createPassword',
        name: user.name,
        email: user.email,
      }
    },

    async login(email: string, password: string): Promise<{ user: SessionUser; token: string }> {
      const normalized = email.trim().toLowerCase()
      const user = await deps.users.findByEmail(normalized)
      if (!user) {
        await verifyPassword(password, dummyPasswordHash)
        notFound('User')
      }
      if (!user.passwordHash) {
        const passwordHash = await hashPassword(password)
        const created = await deps.users.setPasswordIfEmpty(user.id, passwordHash)
        if (!created) {
          const latest = await deps.users.findById(user.id)
          if (!latest?.passwordHash) {
            throw new HttpError(401, 'invalid', 'Invalid email or password')
          }
          const passwordOk = await verifyPassword(password, latest.passwordHash)
          if (!passwordOk) throw new HttpError(401, 'invalid', 'Invalid email or password')
          return issueSession(latest)
        }
        return issueSession({ ...user, passwordHash })
      }
      const passwordOk = await verifyPassword(password, user.passwordHash)
      if (!passwordOk) throw new HttpError(401, 'invalid', 'Invalid email or password')
      return issueSession(user)
    },

    async refresh(token: string | undefined): Promise<{ user: SessionUser; token: string }> {
      const user = await currentUser(token)
      if (!user || !token) unauthorized()
      const nextToken = createToken()
      await withTransaction(async (transaction) => {
        await deps.sessions.deleteByTokenHash(hashToken(token), transaction)
        await deps.sessions.insert(
          {
            tokenHash: hashToken(nextToken),
            userId: user.id,
            expiresAt: new Date(Date.now() + SESSION_MS),
          },
          transaction,
        )
      })
      return { user, token: nextToken }
    },

    async logout(token: string | undefined): Promise<void> {
      if (token) await deps.sessions.deleteByTokenHash(hashToken(token))
    },

    async registerContent(input: {
      name: string
      email: string
      password: string
    }): Promise<{ user: SessionUser; token: string }> {
      return registerWithRole(deps, { ...input, role: 'content' })
    },

    async registerFirstAdmin(input: {
      name: string
      email: string
      password: string
    }): Promise<{ user: SessionUser; token: string }> {
      if ((await deps.users.countByRole('admin')) > 0) notFound('Registration')
      return registerWithRole(deps, { ...input, role: 'admin' })
    },
  }
}

async function registerWithRole(
  deps: { users: UserRepository; sessions: SessionRepository },
  input: { name: string; email: string; password: string; role: UserRole },
): Promise<{ user: SessionUser; token: string }> {
  const email = input.email.trim().toLowerCase()
  if (await deps.users.findByEmail(email)) conflict('User')
  const user = await deps.users.insert({
    name: input.name.trim(),
    email,
    passwordHash: await hashPassword(input.password),
    role: input.role,
  })
  const token = createToken()
  await deps.sessions.insert({
    tokenHash: hashToken(token),
    userId: user.id,
    expiresAt: new Date(Date.now() + SESSION_MS),
  })
  return { token, user: toSessionUser(user) }
}

export type AuthService = ReturnType<typeof createAuthService>
