import { describe, expect, it, vi } from 'vitest'
import { HttpError } from '../../infrastructure/http/index.js'
import type { ApiEnv } from '../../infrastructure/env/index.js'
import { buildUploadObjectKey, createUploadService } from './upload.service.js'

function testEnv(overrides: Partial<ApiEnv> = {}): ApiEnv {
  return {
    NODE_ENV: 'test',
    PORT: 4000,
    HOST: '127.0.0.1',
    WEB_ORIGIN: 'http://127.0.0.1:3000',
    DATABASE_URL: 'postgresql://127.0.0.1:5432/test',
    DATABASE_SSL: false,
    DATABASE_SSL_REJECT_UNAUTHORIZED: true,
    COOKIE_SECURE: false,
    S3_BUCKET: 'help-assets',
    S3_REGION: 'eu-central-1',
    S3_ACCESS_KEY_ID: 'test-key',
    S3_SECRET_ACCESS_KEY: 'test-secret',
    S3_ENDPOINT: undefined,
    S3_PUBLIC_BASE_URL: 'https://cdn.example.com',
    S3_FORCE_PATH_STYLE: false,
    ...overrides,
  }
}

const publisher = { id: 1, name: 'Sam', email: 'sam@example.com', role: 'content' as const }

describe('upload service', () => {
  it('builds app-scoped image and video keys', () => {
    expect(
      buildUploadObjectKey({ kind: 'image', appSlug: 'pulse', extension: 'png' }),
    ).toMatch(/^it-support\/pulse\/image\/img_[a-f0-9]+\.png$/)
    expect(
      buildUploadObjectKey({ kind: 'video', appSlug: 'pulse', extension: 'mp4' }),
    ).toMatch(/^it-support\/pulse\/video\/vid_[a-f0-9]+\.mp4$/)
    expect(
      buildUploadObjectKey({
        kind: 'image',
        appSlug: 'pulse',
        featureSlug: 'inventory',
        extension: 'jpg',
      }),
    ).toMatch(/^it-support\/pulse\/features\/inventory\/image\/img_[a-f0-9]+\.jpg$/)
  })

  it('uploads an image under it-support/{appSlug}/image', async () => {
    const putObject = vi.fn(async () => undefined)
    const service = createUploadService(testEnv({ S3_PUBLIC_BASE_URL: undefined }), { putObject })
    const buffer = Buffer.from('fake-png')

    const result = await service.uploadMedia(publisher, {
      kind: 'image',
      appSlug: 'pulse',
      buffer,
      filename: 'logo.png',
      mimetype: 'image/png',
    })

    expect(result.key).toMatch(/^it-support\/pulse\/image\//)
    expect(result.url).toMatch(
      /^http:\/\/127\.0\.0\.1:3000\/v1\/media\/it-support\/pulse\/image\//,
    )
    expect(result.kind).toBe('image')
  })

  it('uses S3_PUBLIC_BASE_URL when configured', async () => {
    const putObject = vi.fn(async () => undefined)
    const service = createUploadService(testEnv(), { putObject })

    const result = await service.uploadMedia(publisher, {
      kind: 'image',
      appSlug: 'pulse',
      buffer: Buffer.from('fake-png'),
      filename: 'logo.png',
      mimetype: 'image/png',
    })

    expect(result.url).toMatch(/^https:\/\/cdn\.example\.com\/it-support\/pulse\/image\//)
  })

  it('uploads a video under it-support/{appSlug}/video', async () => {
    const putObject = vi.fn(async () => undefined)
    const service = createUploadService(testEnv(), { putObject })

    const result = await service.uploadMedia(publisher, {
      kind: 'video',
      appSlug: 'pulse',
      buffer: Buffer.from('fake-mp4'),
      filename: 'clip.mp4',
      mimetype: 'video/mp4',
    })

    expect(result.key).toMatch(/^it-support\/pulse\/video\//)
    expect(result.kind).toBe('video')
  })

  it('rejects when appSlug is missing', async () => {
    const service = createUploadService(testEnv(), { putObject: vi.fn() })

    await expect(
      service.uploadMedia(publisher, {
        kind: 'image',
        appSlug: '',
        buffer: Buffer.from('x'),
        filename: 'logo.png',
        mimetype: 'image/png',
      }),
    ).rejects.toMatchObject({ statusCode: 400, code: 'invalid_body' })
  })

  it('rejects when S3 is not configured', async () => {
    const service = createUploadService(
      testEnv({
        S3_BUCKET: undefined,
        S3_REGION: undefined,
        S3_ACCESS_KEY_ID: undefined,
        S3_SECRET_ACCESS_KEY: undefined,
      }),
    )

    await expect(
      service.uploadMedia(publisher, {
        kind: 'image',
        appSlug: 'pulse',
        buffer: Buffer.from('x'),
        filename: 'logo.png',
        mimetype: 'image/png',
      }),
    ).rejects.toMatchObject({ statusCode: 503, code: 'unavailable' } satisfies Partial<HttpError>)
  })

  it('requires a publisher session', async () => {
    const service = createUploadService(testEnv(), { putObject: vi.fn() })

    await expect(
      service.uploadMedia(null, {
        kind: 'image',
        appSlug: 'pulse',
        buffer: Buffer.from('x'),
        filename: 'logo.png',
        mimetype: 'image/png',
      }),
    ).rejects.toMatchObject({ statusCode: 403, code: 'forbidden' })
  })

  it('accepts an image larger than the old 2 MB cap', async () => {
    const putObject = vi.fn(async () => undefined)
    const service = createUploadService(testEnv(), { putObject })
    const buffer = Buffer.alloc(5 * 1024 * 1024)

    const result = await service.uploadMedia(publisher, {
      kind: 'image',
      appSlug: 'pulse',
      buffer,
      filename: 'photo.jpg',
      mimetype: 'image/jpeg',
    })

    expect(result.size).toBe(buffer.byteLength)
    expect(putObject).toHaveBeenCalledOnce()
  })

  it('rejects an image over 25 MB', async () => {
    const service = createUploadService(testEnv(), { putObject: vi.fn() })

    await expect(
      service.uploadMedia(publisher, {
        kind: 'image',
        appSlug: 'pulse',
        buffer: Buffer.alloc(25 * 1024 * 1024 + 1),
        filename: 'photo.jpg',
        mimetype: 'image/jpeg',
      }),
    ).rejects.toMatchObject({ statusCode: 400, code: 'invalid_body' })
  })
})
