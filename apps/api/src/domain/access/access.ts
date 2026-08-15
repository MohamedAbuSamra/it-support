import type { SessionUser } from '@aumet-help/shared'
import { forbidden } from '../../infrastructure/http/index.js'

export function assertPublisher(user: SessionUser | null): asserts user is SessionUser {
  if (user?.role !== 'admin' && user?.role !== 'content') forbidden()
}
