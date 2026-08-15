import type { FastifyReply } from 'fastify'
import type { ApiErrorBody } from '@aumet-help/shared'
import { ForeignKeyConstraintError, UniqueConstraintError, ValidationError } from 'sequelize'
import type { ZodType } from 'zod'

export class HttpError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public fields?: Record<string, string[]>,
  ) {
    super(message)
    this.name = 'HttpError'
  }
}

export function sendError(
  reply: FastifyReply,
  statusCode: number,
  code: string,
  message: string,
  fields?: Record<string, string[]>,
): FastifyReply {
  const body: ApiErrorBody = {
    error: {
      code,
      message,
      fields,
      requestId: reply.request.id,
    },
  }
  return reply.code(statusCode).send(body)
}

export function unauthorized(): never {
  throw new HttpError(401, 'unauthorized', 'Sign in required')
}

export function forbidden(): never {
  throw new HttpError(403, 'forbidden', 'Publishing requires a content or admin account')
}

export function notFound(resourceName: string): never {
  throw new HttpError(404, 'not_found', `${resourceName} not found`)
}

export function conflict(resourceName: string): never {
  throw new HttpError(409, 'conflict', `${resourceName} already exists`)
}

export function invalidBody(message = 'Invalid request payload', fields?: Record<string, string[]>): never {
  throw new HttpError(400, 'invalid_body', message, fields)
}

export function serviceUnavailable(message: string): never {
  throw new HttpError(503, 'unavailable', message)
}

function fieldMap(issues: Array<{ path: PropertyKey[]; message: string }>): Record<string, string[]> {
  const fields: Record<string, string[]> = {}
  for (const issue of issues) {
    const path = issue.path.map(String).join('.') || 'root'
    fields[path] ??= []
    fields[path].push(issue.message)
  }
  return fields
}

export function parseSchema<T>(schema: ZodType<T>, data: unknown, message?: string): T {
  const parsed = schema.safeParse(data)
  if (!parsed.success) invalidBody(message ?? 'Invalid request payload', fieldMap(parsed.error.issues))
  return parsed.data
}

export function isUniqueConstraint(error: unknown): boolean {
  return (
    error instanceof UniqueConstraintError ||
    (error instanceof Error && /UNIQUE constraint failed/i.test(error.message))
  )
}

export function isForeignKeyConstraint(error: unknown): boolean {
  return (
    error instanceof ForeignKeyConstraintError ||
    (error instanceof Error && /FOREIGN KEY constraint failed/i.test(error.message))
  )
}

export function isSequelizeValidation(error: unknown): boolean {
  return error instanceof ValidationError
}

export function sequelizeValidationFields(error: ValidationError): Record<string, string[]> {
  const fields: Record<string, string[]> = {}
  for (const item of error.errors) {
    const path = item.path ?? 'root'
    fields[path] ??= []
    fields[path].push(item.message)
  }
  return fields
}
