import cookie from '@fastify/cookie'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import rateLimit from '@fastify/rate-limit'
import Fastify from 'fastify'
import { ValidationError } from 'sequelize'
import { ZodError } from 'zod'
import { registerAuthController } from './controllers/auth/index.js'
import {
  registerCatalogController,
  registerCategoryController,
  registerFeatureController,
  registerGettingStartedController,
  registerGuideController,
  registerModuleController,
  registerReleaseNoteController,
  registerSolutionController,
  registerVideoController,
} from './controllers/catalog/index.js'
import { registerHealthController } from './controllers/health/index.js'
import { registerLanguageController } from './controllers/languages/index.js'
import { registerUploadController, registerMediaController } from './controllers/uploads/index.js'
import { createId } from './infrastructure/crypto/index.js'
import type { ApiEnv } from './infrastructure/env/index.js'
import { HttpError, sendError, sequelizeValidationFields } from './infrastructure/http/index.js'
import { createDatabase } from './persistence/sequelize.js'
import { createServices, type AppServices } from './services/index.js'

declare module 'fastify' {
  interface FastifyInstance {
    services: AppServices
    env: ApiEnv
  }
}

export async function createApp(env: ApiEnv) {
  const app = Fastify({
    logger: true,
    requestIdHeader: 'x-request-id',
    genReqId: () => createId('req'),
  })
  await createDatabase(env)
  app.decorate('env', env)
  app.decorate('services', createServices(env))

  await app.register(helmet)
  await app.register(cookie)
  await app.register(cors, {
    origin: env.WEB_ORIGIN,
    credentials: true,
  })
  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  })

  await registerAuthController(app)
  await registerCatalogController(app)
  await registerLanguageController(app)
  await registerUploadController(app)
  await registerMediaController(app)
  await registerSolutionController(app)
  await registerModuleController(app)
  await registerFeatureController(app)
  await registerGuideController(app)
  await registerVideoController(app)
  await registerReleaseNoteController(app)
  await registerGettingStartedController(app)
  await registerCategoryController(app)
  await registerHealthController(app)

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof HttpError) {
      return sendError(reply, error.statusCode, error.code, error.message, error.fields)
    }
    if (error instanceof ValidationError) {
      return sendError(reply, 400, 'invalid_body', 'Invalid record', sequelizeValidationFields(error))
    }
    if (error instanceof ZodError) {
      return sendError(reply, 400, 'invalid_body', 'Invalid request')
    }
    request.log.error({ err: error }, 'Unhandled API error')
    return sendError(reply, 500, 'internal', 'Internal server error')
  })

  return app
}
