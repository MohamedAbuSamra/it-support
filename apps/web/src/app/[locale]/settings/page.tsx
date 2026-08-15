import { settingsController } from '@/controllers/settings'
import { renderLocalized } from '@/controllers/shared'

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return renderLocalized(params, () => settingsController())
}
