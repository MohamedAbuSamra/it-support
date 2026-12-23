import { getLocale } from 'next-intl/server'
import type { ContentBlock } from '@it-support/shared'
import { GettingStartedBlockList } from './GettingStartedBlockList'

export async function GettingStartedBlocks({ blocks }: { blocks: ContentBlock[] }) {
  const locale = await getLocale()
  return <GettingStartedBlockList blocks={blocks} locale={locale} />
}
