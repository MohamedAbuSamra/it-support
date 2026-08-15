import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { z } from 'zod'

function emptyToUndefined(value: unknown): unknown {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  return trimmed === '' ? undefined : trimmed
}

function booleanFromEnv(defaultValue: boolean) {
  return z.preprocess(emptyToUndefined, z.enum(['true', 'false']).optional()).transform((value) =>
    value === undefined ? defaultValue : value === 'true',
  )
}

const optionalString = z.preprocess(emptyToUndefined, z.string().min(1).optional())
const optionalUrl = z.preprocess(emptyToUndefined, z.string().url().optional())

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().default(4000),
    HOST: z.preprocess(emptyToUndefined, z.string().optional()).transform(
      // Bind loopback only — Next in the same process group proxies /v1. Never expose the API on 0.0.0.0.
      (value) => value ?? '127.0.0.1',
    ),
    WEB_ORIGIN: z.string().default('http://127.0.0.1:3000'),
    DATABASE_URL: z
      .string()
      .min(1)
      .refine(
        (value) => value.startsWith('postgres://') || value.startsWith('postgresql://'),
        'DATABASE_URL must start with postgres:// or postgresql://',
      ),
    DATABASE_SSL: booleanFromEnv(true),
    DATABASE_SSL_REJECT_UNAUTHORIZED: booleanFromEnv(true),
    COOKIE_SECURE: booleanFromEnv(process.env.NODE_ENV === 'production'),
    S3_BUCKET: optionalString,
    S3_REGION: optionalString,
    S3_ACCESS_KEY_ID: optionalString,
    S3_SECRET_ACCESS_KEY: optionalString,
    S3_ENDPOINT: optionalUrl,
    S3_PUBLIC_BASE_URL: optionalUrl,
    S3_FORCE_PATH_STYLE: booleanFromEnv(false),
  })
  .superRefine((data, ctx) => {
    const required = [data.S3_BUCKET, data.S3_REGION, data.S3_ACCESS_KEY_ID, data.S3_SECRET_ACCESS_KEY]
    const present = required.filter(Boolean).length
    if (present > 0 && present < required.length) {
      ctx.addIssue({
        code: 'custom',
        message:
          'S3_BUCKET, S3_REGION, S3_ACCESS_KEY_ID, and S3_SECRET_ACCESS_KEY must all be set together',
      })
    }
  })

export type ApiEnv = z.infer<typeof envSchema>

export type S3EnvConfig = {
  bucket: string
  region: string
  accessKeyId: string
  secretAccessKey: string
  endpoint?: string
  publicBaseUrl?: string
  /** Site origin used for /v1/media proxy URLs when the bucket is private. */
  mediaBaseUrl: string
  forcePathStyle: boolean
}

export function resolveS3Config(env: ApiEnv): S3EnvConfig | null {
  if (!env.S3_BUCKET || !env.S3_REGION || !env.S3_ACCESS_KEY_ID || !env.S3_SECRET_ACCESS_KEY) {
    return null
  }
  return {
    bucket: env.S3_BUCKET,
    region: env.S3_REGION,
    accessKeyId: env.S3_ACCESS_KEY_ID,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    endpoint: env.S3_ENDPOINT,
    publicBaseUrl: env.S3_PUBLIC_BASE_URL,
    mediaBaseUrl: env.WEB_ORIGIN,
    forcePathStyle: env.S3_FORCE_PATH_STYLE,
  }
}

function applyDotEnvFile(filePath: string): void {
  if (!existsSync(filePath)) return
  const text = readFileSync(filePath, 'utf8')
  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const separator = line.indexOf('=')
    if (separator === -1) continue
    const key = line.slice(0, separator).trim()
    const value = line.slice(separator + 1).trim()
    if (!(key in process.env)) process.env[key] = value
  }
}

function loadDotEnv(): void {
  applyDotEnvFile(resolve(process.cwd(), '.env'))
  applyDotEnvFile(resolve(process.cwd(), '../../.env'))
}

export function loadEnv(): ApiEnv {
  loadDotEnv()
  const parsed = envSchema.safeParse(process.env)
  if (!parsed.success) {
    throw new Error(`Invalid API environment: ${parsed.error.message}`)
  }
  return parsed.data
}
