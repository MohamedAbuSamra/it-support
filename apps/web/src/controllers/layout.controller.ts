import { cookies } from 'next/headers'
import { SESSION_COOKIE } from '@aumet-help/shared'
import type { AuthRole } from '@/config/access'

export async function layoutController(): Promise<{ role: AuthRole | null }> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  return { role: token ? 'content' : null }
}
