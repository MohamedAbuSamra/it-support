import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { mediaPath } from '@it-support/shared'
import type { S3EnvConfig } from '../env/index.js'

export function createS3Client(config: S3EnvConfig): S3Client {
  return new S3Client({
    region: config.region,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
    ...(config.endpoint
      ? {
          endpoint: config.endpoint,
          forcePathStyle: config.forcePathStyle,
        }
      : {}),
  })
}

export function publicObjectUrl(config: S3EnvConfig, key: string): string {
  if (config.publicBaseUrl) {
    return `${config.publicBaseUrl.replace(/\/$/, '')}/${key}`
  }
  // Private buckets cannot be hotlinked — serve through the API (Next proxies /v1).
  return `${config.mediaBaseUrl.replace(/\/$/, '')}${mediaPath(key)}`
}

export async function putObjectToS3(
  config: S3EnvConfig,
  input: { key: string; body: Buffer; contentType: string },
): Promise<void> {
  const client = createS3Client(config)
  await client.send(
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: input.key,
      Body: input.body,
      ContentType: input.contentType,
    }),
  )
}

export async function getObjectFromS3(
  config: S3EnvConfig,
  key: string,
): Promise<{ body: Buffer; contentType: string } | null> {
  const client = createS3Client(config)
  try {
    const result = await client.send(
      new GetObjectCommand({
        Bucket: config.bucket,
        Key: key,
      }),
    )
    if (!result.Body) return null
    const body = Buffer.from(await result.Body.transformToByteArray())
    return {
      body,
      contentType: result.ContentType || 'application/octet-stream',
    }
  } catch {
    return null
  }
}
