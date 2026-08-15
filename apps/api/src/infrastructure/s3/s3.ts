import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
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
  if (config.endpoint) {
    return `${config.endpoint.replace(/\/$/, '')}/${config.bucket}/${key}`
  }
  return `https://${config.bucket}.s3.${config.region}.amazonaws.com/${key}`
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
