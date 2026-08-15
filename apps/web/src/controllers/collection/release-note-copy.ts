import { localizedText, type ReleaseNote } from '@aumet-help/shared'

export function releaseNoteBlurb(item: ReleaseNote, locale: string): string {
  const text = item.blocks.find((block) => block.kind === 'text' || block.kind === 'step')
  if (!text) return item.summary
  return localizedText(text.body, locale) || localizedText(text.titles, locale) || item.summary
}

export function formatReleaseStamp(iso: string | null | undefined, locale: string): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function latestNextReleaseAt(notes: ReleaseNote[]): string | null {
  return notes[0]?.nextReleaseAt ?? null
}
