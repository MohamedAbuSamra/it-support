import { getLocale } from 'next-intl/server'
import { localizedText, type Guide } from '@it-support/shared'
import { BasePageHeader } from '@/components/base'
import { GettingStartedBlocks } from '@/views/getting-started/GettingStartedBlocks'
import { DeleteContentButton } from '@/views/publisher'
import { GuideEditButton } from './GuideEditButton'

export async function GuideDetailView({ guide }: { guide: Guide }) {
  const locale = await getLocale()
  const fromBlocks = guide.blocks.find((block) => block.kind === 'text' || block.kind === 'step')
  const description = fromBlocks
    ? localizedText(fromBlocks.body, locale) || localizedText(fromBlocks.titles, locale)
    : guide.description

  return (
    <div className="app-stack">
      <BasePageHeader
        title={guide.title}
        description={description}
        actions={
          <div className="app-page-header-actions">
            <GuideEditButton guide={guide} />
            <DeleteContentButton
              kind="guides"
              id={guide.id}
              name={guide.title}
              afterHref="/guides"
            />
          </div>
        }
      />
      {guide.blocks.length > 0 ? (
        <GettingStartedBlocks blocks={guide.blocks} />
      ) : (
        <div className="app-prose-body">{guide.content}</div>
      )}
    </div>
  )
}
