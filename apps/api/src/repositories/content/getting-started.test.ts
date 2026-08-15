import { describe, expect, it } from 'vitest'
import { emptyContentBlock } from '@aumet-help/shared'
import { gettingStartedBody, pageQuery } from '../../validation/schemas/index.js'

describe('getting started body', () => {
  const base = {
    name: 'Welcome',
    names: { en: 'Welcome', ar: 'مرحبا' },
    slug: 'welcome',
    solutionId: 1,
  }

  it('accepts text, step, image, and video blocks', () => {
    const parsed = gettingStartedBody.parse({
      ...base,
      blocks: [
        { kind: 'text', body: { en: 'Install the app.' } },
        { kind: 'step', titles: { en: 'Open Pulse' }, body: { en: 'Tap the icon.' } },
        { kind: 'image', mediaUrl: 'https://example.com/shot.png' },
        { kind: 'video', mediaUrl: '/v1/media/aumet-help/pulse/video/clip.mp4' },
      ],
    })
    expect(parsed.blocks).toHaveLength(4)
    expect(parsed.blocks[0]?.kind).toBe('text')
    expect(parsed.blocks[2]?.mediaWidth).toBe(100)
  })

  it('accepts a custom image width', () => {
    const parsed = gettingStartedBody.parse({
      ...base,
      blocks: [{ kind: 'image', mediaUrl: 'https://example.com/shot.png', mediaWidth: 50 }],
    })
    expect(parsed.blocks[0]?.mediaWidth).toBe(50)
  })

  it('rejects a text block with no copy', () => {
    const result = gettingStartedBody.safeParse({
      ...base,
      blocks: [{ kind: 'text', body: {} }],
    })
    expect(result.success).toBe(false)
  })

  it('rejects an image width outside the allowed range', () => {
    const result = gettingStartedBody.safeParse({
      ...base,
      blocks: [{ kind: 'image', mediaUrl: 'https://example.com/shot.png', mediaWidth: 10 }],
    })
    expect(result.success).toBe(false)
  })

  it('rejects an image block without a URL', () => {
    const result = gettingStartedBody.safeParse({
      ...base,
      blocks: [emptyContentBlock('image')],
    })
    expect(result.success).toBe(false)
  })

  it('accepts a solutionId list filter', () => {
    const parsed = pageQuery.parse({ solutionId: '4' })
    expect(parsed.solutionId).toBe(4)
  })
})
