import { getSessionUser } from '@/models/auth'
import type { AuthRole } from '@/config/access'
import type { Language } from '@aumet-help/shared'
import { languagesController } from '@/controllers/languages'

export async function layoutController(): Promise<{
  role: AuthRole | null
  languages: Language[]
}> {
  const [user, languages] = await Promise.all([
    getSessionUser(),
    languagesController.listEnabled(),
  ])
  return { role: user?.role ?? null, languages }
}
