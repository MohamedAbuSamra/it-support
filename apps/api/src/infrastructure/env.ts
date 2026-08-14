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

const envSchema = z.object({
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
})

export type ApiEnv = z.infer<typeof envSchema>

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
