import { describe, expect, it } from 'vitest'
import { pageQuery, releaseNoteBody } from '../../validation/schemas/index.js'

const releaseNoteSeed = {
  slug: 'pulse-2-4',
  solutionId: 1,
  title: 'Pulse 2.4',
  summary: 'Faster catalog search and Arabic RTL fixes.',
  body: 'Search results now stay on the current app. RTL drawers open from the start edge.',
  highlights: ['Faster catalog search', 'RTL drawer fix'],
  tags: ['pulse', 'search'],
  estimatedMinutes: 4,
  publishedAt: '2026-08-01T09:00:00.000Z',
  nextReleaseAt: '2026-09-15T09:00:00.000Z',
  blocks: [
    { kind: 'text' as const, body: { en: 'Search results now stay on the current app.' } },
    {
      kind: 'step' as const,
      titles: { en: 'Open Pulse' },
      body: { en: 'Use the start-edge drawer on Arabic.' },
    },
  ],
}

describe('release note body', () => {
  it('accepts a seeded note with release and next-release timestamps', () => {
    const parsed = releaseNoteBody.parse(releaseNoteSeed)
    expect(parsed.publishedAt).toBe('2026-08-01T09:00:00.000Z')
    expect(parsed.nextReleaseAt).toBe('2026-09-15T09:00:00.000Z')
    expect(parsed.blocks).toHaveLength(2)
    expect(parsed.highlights).toEqual(['Faster catalog search', 'RTL drawer fix'])
  })

  it('accepts canvas blocks without highlights', () => {
    const parsed = releaseNoteBody.parse({
      ...releaseNoteSeed,
      highlights: [],
      blocks: [{ kind: 'text', body: { en: 'Ship notes in the canvas.' } }],
    })
    expect(parsed.highlights).toEqual([])
    expect(parsed.blocks?.[0]?.kind).toBe('text')
  })

  it('treats an empty next-release stamp as unset', () => {
    const parsed = releaseNoteBody.parse({
      ...releaseNoteSeed,
      nextReleaseAt: '',
    })
    expect(parsed.nextReleaseAt).toBeNull()
  })

  it('accepts a solutionId list filter', () => {
    const parsed = pageQuery.parse({ solutionId: '3' })
    expect(parsed.solutionId).toBe(3)
  })
})
