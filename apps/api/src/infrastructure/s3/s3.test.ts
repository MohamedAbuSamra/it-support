import { describe, expect, it } from 'vitest'
import { publicObjectUrl } from './s3.js'
import type { S3EnvConfig } from '../env/index.js'

const base: S3EnvConfig = {
  bucket: 'help-assets',
  region: 'eu-central-1',
  accessKeyId: 'key',
  secretAccessKey: 'secret',
  forcePathStyle: false,
}

describe('publicObjectUrl', () => {
  it('prefers the public base URL', () => {
    expect(publicObjectUrl({ ...base, publicBaseUrl: 'https://cdn.example.com/' }, 'a/b.png')).toBe(
      'https://cdn.example.com/a/b.png',
    )
  })

  it('uses endpoint path style when set', () => {
    expect(publicObjectUrl({ ...base, endpoint: 'https://s3.example.com' }, 'a/b.png')).toBe(
      'https://s3.example.com/help-assets/a/b.png',
    )
  })

  it('falls back to virtual-hosted AWS URLs', () => {
    expect(publicObjectUrl(base, 'a/b.png')).toBe(
      'https://help-assets.s3.eu-central-1.amazonaws.com/a/b.png',
    )
  })
})
