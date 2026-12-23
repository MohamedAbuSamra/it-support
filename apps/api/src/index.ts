import { loadEnv } from './infrastructure/env/index.js'
import { createApp } from './app.js'

const env = loadEnv()
const app = await createApp(env)

await app.listen({ port: env.PORT, host: env.HOST })
app.log.info({ port: env.PORT, host: env.HOST }, 'IT Support API listening')
