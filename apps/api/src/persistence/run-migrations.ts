import { loadEnv } from '../infrastructure/env/index.js'
import { createMigrator } from './migrator.js'
import { initModels } from './models/index.js'
import { createSequelize } from './sequelize.js'

const env = loadEnv()
const sequelize = createSequelize(env)
initModels(sequelize)
await sequelize.authenticate()

const migrator = createMigrator(sequelize)
if (process.argv.includes('--down')) {
  await migrator.down()
} else {
  await migrator.up()
}

await sequelize.close()
