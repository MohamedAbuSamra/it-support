import type { FastifyReply } from 'fastify'
import { SESSION_COOKIE } from '@it-support/shared'

export function setSessionCookie(reply: FastifyReply, token: string, secure: boolean): void {
  reply.setCookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
    secure,
  })
}

export function clearSessionCookie(reply: FastifyReply): void {
  reply.clearCookie(SESSION_COOKIE, { path: '/' })
}

export function readSessionToken(cookies: Record<string, string | undefined>): string | undefined {
  return cookies[SESSION_COOKIE]
}
