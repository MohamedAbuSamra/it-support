import { cookies } from 'next/headers'
import { SESSION_COOKIE, type Language } from '@aumet-help/shared'
import type { AuthRole } from '@/config/access'
import { languagesController } from '@/controllers/languages.controller'

export async function layoutController(): Promise<{
  role: AuthRole | null
  languages: Language[]
}> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  const languages = await languagesController.listEnabled()
  return { role: token ? 'content' : null, languages }
}
