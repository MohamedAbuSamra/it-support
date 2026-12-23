import type { FastifyInstance } from 'fastify'
import { apiPaths } from '@it-support/shared'
import { clearSessionCookie, readSessionToken, setSessionCookie } from '../../infrastructure/cookies/index.js'
import { parseSchema, unauthorized } from '../../infrastructure/http/index.js'
import { emailBody, loginBody, registerBody } from '../../validation/schemas/index.js'

function cookieSecure(app: FastifyInstance): boolean {
  return Boolean(app.env.COOKIE_SECURE) || app.env.NODE_ENV === 'production'
}

const loginRateLimit = {
  config: {
    rateLimit: {
      max: 5,
      timeWindow: '15 minutes',
    },
  },
}

export async function registerAuthController(app: FastifyInstance): Promise<void> {
  app.get(apiPaths.me, async (request, reply) => {
    const user = await app.services.auth.currentUser(readSessionToken(request.cookies))
    if (!user) return unauthorized()
    return reply.send({ user })
  })

  app.post(apiPaths.sessionChallenges, loginRateLimit, async (request) => {
    const body = parseSchema(emailBody, request.body, 'Invalid email')
    return app.services.auth.challenge(body.email)
  })

  app.post(apiPaths.session, loginRateLimit, async (request, reply) => {
    const body = parseSchema(loginBody, request.body, 'Invalid credentials payload')
    const { user, token } = await app.services.auth.login(body.email, body.password)
    setSessionCookie(reply, token, cookieSecure(app))
    return { user }
  })

  app.put(apiPaths.session, async (request, reply) => {
    const { user, token } = await app.services.auth.refresh(readSessionToken(request.cookies))
    setSessionCookie(reply, token, cookieSecure(app))
    return { user }
  })

  app.delete(apiPaths.session, async (request, reply) => {
    await app.services.auth.logout(readSessionToken(request.cookies))
    clearSessionCookie(reply)
    return reply.code(204).send()
  })

  app.post(apiPaths.registrations, loginRateLimit, async (request, reply) => {
    const body = parseSchema(registerBody, request.body, 'Invalid registration')
    const { user, token } = await app.services.auth.registerContent(body)
    setSessionCookie(reply, token, cookieSecure(app))
    return reply.code(201).send({ user })
  })

  app.post(apiPaths.adminRegistrations, loginRateLimit, async (request, reply) => {
    const body = parseSchema(registerBody, request.body, 'Invalid registration')
    const { user, token } = await app.services.auth.registerFirstAdmin(body)
    setSessionCookie(reply, token, cookieSecure(app))
    return reply.code(201).send({ user })
  })
}
