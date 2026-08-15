import { getLocale } from 'next-intl/server'
import { localizedText, type GettingStarted } from '@aumet-help/shared'
import { BasePageHeader } from '@/components/base'
import { GettingStartedBlocks } from './GettingStartedBlocks'
import { GettingStartedEditButton } from './GettingStartedEditButton'
import { DeleteContentButton } from '@/views/publisher'

export async function GettingStartedDetailView({ article }: { article: GettingStarted }) {
  const locale = await getLocale()
  const title = localizedText(article.names, locale, article.name)

  return (
    <div className="app-stack">
      <BasePageHeader
        title={title}
        description={article.solutionName}
        actions={
          <div className="app-page-header-actions">
            <GettingStartedEditButton article={article} />
            <DeleteContentButton
              kind="gettingStarted"
              id={article.id}
              name={title}
              afterHref={`/apps/${article.solutionSlug}`}
            />
          </div>
        }
      />
      <GettingStartedBlocks blocks={article.blocks} />
    </div>
  )
}
