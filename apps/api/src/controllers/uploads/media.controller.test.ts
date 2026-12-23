import { describe, expect, it } from 'vitest'
import { isAllowedMediaKey } from './media.controller.js'

describe('isAllowedMediaKey', () => {
  it('accepts current and previously stored object keys', () => {
    expect(isAllowedMediaKey('it-support/pulse/image/img_abc.png')).toBe(true)
    expect(isAllowedMediaKey('aumet-help/pulse/image/img_abc.png')).toBe(true)
    expect(isAllowedMediaKey('it-support/pulse/features/inventory/video/vid_abc.mp4')).toBe(true)
  })

  it('rejects keys outside the app media prefixes', () => {
    expect(isAllowedMediaKey('other/pulse/image/img_abc.png')).toBe(false)
    expect(isAllowedMediaKey('../secret')).toBe(false)
  })
})
