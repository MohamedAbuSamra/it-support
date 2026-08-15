import { describe, expect, it } from 'vitest'
import { guideBody, pageQuery } from '../../validation/schemas/index.js'

describe('guide body', () => {
  const base = {
    slug: 'install-pulse',
    moduleId: 1,
    title: 'Install Pulse',
    description: 'Set up the app.',
    content: 'Download and sign in.',
    estimatedMinutes: 5,
    difficulty: 'beginner',
  }

  it('accepts a guide without blocks', () => {
    const parsed = guideBody.parse(base)
    expect(parsed.blocks).toBeUndefined()
    expect(parsed.steps).toEqual([])
  })

  it('accepts canvas blocks on a guide', () => {
    const parsed = guideBody.parse({
      ...base,
      blocks: [
        { kind: 'text', body: { en: 'Open Pulse.' } },
        { kind: 'step', titles: { en: 'Sign in' }, body: { en: 'Use your work email.' } },
      ],
    })
    expect(parsed.blocks).toHaveLength(2)
    expect(parsed.blocks?.[1]?.kind).toBe('step')
  })

  it('accepts a solutionId list filter', () => {
    const parsed = pageQuery.parse({ solutionId: '8' })
    expect(parsed.solutionId).toBe(8)
  })
})
