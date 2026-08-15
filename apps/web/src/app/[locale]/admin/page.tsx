import { adminController } from '@/controllers/admin'
import { renderLocalized } from '@/controllers/shared'

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return renderLocalized(params, () => adminController())
}
