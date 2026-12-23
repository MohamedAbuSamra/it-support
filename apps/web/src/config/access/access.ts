import type { AccessLevel, UserRole } from '@it-support/shared'

export type { AccessLevel }
export type AuthRole = UserRole

export function canAccess(access: AccessLevel, role: AuthRole | null): boolean {
  if (access === 'public') return true
  if (access === 'private') return role === 'admin' || role === 'content'
  return role === 'admin' || role === 'content'
}
