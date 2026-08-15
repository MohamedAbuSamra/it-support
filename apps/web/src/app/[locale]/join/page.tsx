import { registerController } from '@/controllers/auth'
import { renderLocalized } from '@/controllers/shared'

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return renderLocalized(params, () => registerController('content'))
}
