import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { QueryInterface, Sequelize } from 'sequelize'
import { SequelizeStorage, Umzug } from 'umzug'

const migrationsDir = join(dirname(fileURLToPath(import.meta.url)), 'migrations')

export function createMigrator(sequelize: Sequelize) {
  return new Umzug({
    migrations: {
      glob: ['[0-9]*.ts', { cwd: migrationsDir }],
      resolve: ({ name, path: filePath, context }) => ({
        name,
        up: async () => {
          const migration = await import(pathToFileURL(filePath!).href)
          return migration.up(context as QueryInterface)
        },
        down: async () => {
          const migration = await import(pathToFileURL(filePath!).href)
          return migration.down(context as QueryInterface)
        },
      }),
    },
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize }),
    logger: console,
  })
}
