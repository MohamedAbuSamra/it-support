import { loginController } from '@/controllers/auth.controller'
import { renderLocalized } from '@/controllers/page'

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return renderLocalized(params, () => loginController())
}
