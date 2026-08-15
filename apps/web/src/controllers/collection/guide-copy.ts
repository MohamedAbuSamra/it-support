import { localizedText, type Guide } from '@aumet-help/shared'

export function guideBlurb(item: Guide, locale: string): string {
  const text = item.blocks.find((block) => block.kind === 'text' || block.kind === 'step')
  if (!text) return item.description
  return localizedText(text.body, locale) || localizedText(text.titles, locale) || item.description
}
