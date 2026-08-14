import { registerController } from '@/controllers/register.controller'
import { renderLocalized } from '@/controllers/page'

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return renderLocalized(params, () => registerController('content'))
}
