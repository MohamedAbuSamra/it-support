import { describe, expect, it, vi } from 'vitest'
import { HttpError } from '../../infrastructure/http/index.js'
import type { ApiEnv } from '../../infrastructure/env/index.js'
import { createUploadService } from './upload.service.js'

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

const publisher = { id: 1, name: 'Sam', email: 'sam@aumet.com', role: 'content' as const }

describe('upload service', () => {
  it('uploads an image to S3 and returns the public URL', async () => {
    const putObject = vi.fn(async () => undefined)
    const service = createUploadService(testEnv(), { putObject })
    const buffer = Buffer.from('fake-png')

    const result = await service.uploadImage(publisher, {
      buffer,
      filename: 'logo.png',
      mimetype: 'image/png',
    })

    expect(putObject).toHaveBeenCalledOnce()
    const putArgs = putObject.mock.calls[0] as unknown as [
      unknown,
      { contentType: string; body: Buffer },
    ]
    expect(putArgs[1]).toMatchObject({
      contentType: 'image/png',
      body: buffer,
    })
    expect(result.url).toMatch(/^https:\/\/cdn\.example\.com\/aumet-help\/uploads\//)
    expect(result.contentType).toBe('image/png')
    expect(result.size).toBe(buffer.byteLength)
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
      service.uploadImage(publisher, {
        buffer: Buffer.from('x'),
        filename: 'logo.png',
        mimetype: 'image/png',
      }),
    ).rejects.toMatchObject({ statusCode: 503, code: 'unavailable' } satisfies Partial<HttpError>)
  })

  it('rejects unsupported types', async () => {
    const service = createUploadService(testEnv(), { putObject: vi.fn() })

    await expect(
      service.uploadImage(publisher, {
        buffer: Buffer.from('x'),
        filename: 'notes.pdf',
        mimetype: 'application/pdf',
      }),
    ).rejects.toMatchObject({ statusCode: 400, code: 'invalid_body' })
  })

  it('requires a publisher session', async () => {
    const service = createUploadService(testEnv(), { putObject: vi.fn() })

    await expect(
      service.uploadImage(null, {
        buffer: Buffer.from('x'),
        filename: 'logo.png',
        mimetype: 'image/png',
      }),
    ).rejects.toMatchObject({ statusCode: 403, code: 'forbidden' })
  })
})
