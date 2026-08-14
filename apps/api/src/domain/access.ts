import type { SessionUser } from '@aumet-help/shared'
import { forbidden } from '../infrastructure/http.js'

export function assertAdmin(user: SessionUser | null): asserts user is SessionUser {
  if (user?.role !== 'admin') forbidden()
}
