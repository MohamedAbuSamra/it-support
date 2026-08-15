import { apiPaths, type SessionChallenge, type SessionResponse, type SessionUser } from '@aumet-help/shared'
import { apiRequest } from '@/models/shared'

export async function getSessionUser(): Promise<SessionUser | null> {
  const payload = await apiRequest<SessionResponse | null>(apiPaths.me, { fallback: null })
  return payload?.user ?? null
}

export async function checkEmail(email: string): Promise<SessionChallenge> {
  return apiRequest<SessionChallenge>(apiPaths.sessionChallenges, {
    method: 'POST',
    body: { email },
  })
}

export async function login(email: string, password: string): Promise<SessionUser> {
  const payload = await apiRequest<SessionResponse>(apiPaths.session, {
    method: 'POST',
    body: { email, password },
  })
  return payload.user
}

export async function refreshSession(): Promise<SessionUser> {
  const payload = await apiRequest<SessionResponse>(apiPaths.session, { method: 'PUT' })
  return payload.user
}

export async function logout(): Promise<void> {
  await apiRequest<void>(apiPaths.session, { method: 'DELETE' })
}

export async function registerContent(input: {
  name: string
  email: string
  password: string
}): Promise<SessionUser> {
  const payload = await apiRequest<SessionResponse>(apiPaths.registrations, {
    method: 'POST',
    body: input,
  })
  return payload.user
}

export async function registerFirstAdmin(input: {
  name: string
  email: string
  password: string
}): Promise<SessionUser> {
  const payload = await apiRequest<SessionResponse>(apiPaths.adminRegistrations, {
    method: 'POST',
    body: input,
  })
  return payload.user
}
