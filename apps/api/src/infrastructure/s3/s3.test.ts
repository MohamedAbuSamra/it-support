import { describe, expect, it } from 'vitest'
import { publicObjectUrl } from './s3.js'
import type { S3EnvConfig } from '../env/index.js'

const base: S3EnvConfig = {
  bucket: 'help-assets',
  region: 'eu-central-1',
  accessKeyId: 'key',
  secretAccessKey: 'secret',
  mediaBaseUrl: 'http://127.0.0.1:3000',
  forcePathStyle: false,
}

describe('publicObjectUrl', () => {
  it('prefers the public base URL', () => {
    expect(publicObjectUrl({ ...base, publicBaseUrl: 'https://cdn.example.com/' }, 'a/b.png')).toBe(
      'https://cdn.example.com/a/b.png',
    )
  })

  it('falls back to the API media proxy for private buckets', () => {
    expect(publicObjectUrl(base, 'aumet-help/pulse/image/img_abc.png')).toBe(
      'http://127.0.0.1:3000/v1/media/aumet-help/pulse/image/img_abc.png',
    )
  })
})
