import { createRequire } from 'node:module'
import { Sequelize } from 'sequelize'
import type { ApiEnv } from '../infrastructure/env/index.js'
import { createMigrator } from './migrator.js'
import { initModels } from './models/index.js'
import { postgresConnectionString } from './shared/postgres-url.js'

const require = createRequire(import.meta.url)

let active: Sequelize | undefined

export function getSequelize(): Sequelize {
  if (!active) throw new Error('Database not initialized')
  return active
}

function sslOptions(env: ApiEnv): Record<string, unknown> | undefined {
  if (!env.DATABASE_SSL) return undefined
  return {
    ssl: {
      require: true,
      rejectUnauthorized: env.DATABASE_SSL_REJECT_UNAUTHORIZED,
    },
  }
}

export function createSequelize(env: ApiEnv): Sequelize {
  return new Sequelize(postgresConnectionString(env.DATABASE_URL, {
    ssl: env.DATABASE_SSL,
    rejectUnauthorized: env.DATABASE_SSL_REJECT_UNAUTHORIZED,
  }), {
    dialect: 'postgres',
    dialectModule: require('pg'),
    logging: env.NODE_ENV === 'development' ? (sql: string) => console.debug(sql) : false,
    dialectOptions: sslOptions(env),
    pool: {
      max: 10,
      min: 0,
      acquire: 30_000,
      idle: 10_000,
    },
    define: {
      underscored: true,
      freezeTableName: true,
    },
  })
}

export async function createDatabase(env: ApiEnv): Promise<Sequelize> {
  const sequelize = createSequelize(env)
  initModels(sequelize)
  await sequelize.authenticate()
  await createMigrator(sequelize).up()
  active = sequelize
  return sequelize
}

export async function closeDatabase(): Promise<void> {
  if (!active) return
  await active.close()
  active = undefined
}
