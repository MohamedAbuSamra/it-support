import { getLocale, getTranslations } from 'next-intl/server'
import { localizedText, type ReleaseNote } from '@aumet-help/shared'
import { BasePageHeader } from '@/components/base'
import { formatReleaseStamp } from '@/controllers/collection/release-note-copy'
import { GettingStartedBlocks } from '@/views/getting-started/GettingStartedBlocks'
import { DeleteContentButton } from '@/views/publisher'
import { ReleaseNoteEditButton } from './ReleaseNoteEditButton'

export async function ReleaseNoteDetailView({ note }: { note: ReleaseNote }) {
  const locale = await getLocale()
  const t = await getTranslations('nav')
  const fromBlocks = note.blocks.find((block) => block.kind === 'text' || block.kind === 'step')
  const description = fromBlocks
    ? localizedText(fromBlocks.body, locale) || localizedText(fromBlocks.titles, locale)
    : note.summary
  const released = formatReleaseStamp(note.publishedAt, locale)
  const next = formatReleaseStamp(note.nextReleaseAt, locale)
  const stamps = [
    released ? t('releasedAt', { date: released }) : '',
    next ? t('nextReleaseAt', { date: next }) : '',
  ].filter(Boolean)

  return (
    <div className="app-stack">
      <BasePageHeader
        title={note.title}
        description={description}
        actions={
          <div className="app-page-header-actions">
            <ReleaseNoteEditButton note={note} />
            <DeleteContentButton
              kind="releaseNotes"
              id={note.id}
              name={note.title}
              afterHref="/release-notes"
            />
          </div>
        }
      />
      {stamps.length > 0 ? <p className="app-release-stamp">{stamps.join(' · ')}</p> : null}
      {note.blocks.length > 0 ? (
        <GettingStartedBlocks blocks={note.blocks} />
      ) : (
        <div className="app-prose-body">{note.body}</div>
      )}
    </div>
  )
}
