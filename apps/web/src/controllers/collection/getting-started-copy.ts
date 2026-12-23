import { localizedText, type GettingStarted } from '@it-support/shared'

export function gettingStartedBlurb(item: GettingStarted, locale: string): string {
  const text = item.blocks.find((block) => block.kind === 'text' || block.kind === 'step')
  if (!text) return item.solutionName
  return localizedText(text.body, locale) || localizedText(text.titles, locale) || item.solutionName
}
