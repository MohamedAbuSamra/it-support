import { getLocale } from 'next-intl/server'
import { localizedText, type GettingStarted } from '@aumet-help/shared'
import { BasePageHeader } from '@/components/base'
import { GettingStartedBlocks } from './GettingStartedBlocks'
import { GettingStartedEditButton } from './GettingStartedEditButton'

export async function GettingStartedDetailView({ article }: { article: GettingStarted }) {
  const locale = await getLocale()
  const title = localizedText(article.names, locale, article.name)

  return (
    <div className="app-stack">
      <BasePageHeader
        title={title}
        description={article.solutionName}
        actions={<GettingStartedEditButton article={article} />}
      />
      <GettingStartedBlocks blocks={article.blocks} />
    </div>
  )
}
