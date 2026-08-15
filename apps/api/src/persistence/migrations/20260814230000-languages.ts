import type { QueryInterface } from 'sequelize'
import {
  createdAtColumn,
  deletedAtColumn,
  requiredBoolean,
  requiredInt,
  requiredString,
  serialId,
  updatedAtColumn,
} from '../shared/columns.js'

export async function up(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.createTable('languages', {
    id: serialId(),
    code: requiredString(16),
    label: requiredString(120),
    direction: requiredString(3),
    enabled: requiredBoolean(true),
    sort_order: requiredInt(),
    created_at: createdAtColumn(),
    updated_at: updatedAtColumn(),
    deleted_at: deletedAtColumn(),
  })

  const sql = queryInterface.sequelize
  await sql.query(
    'CREATE UNIQUE INDEX languages_code_live_idx ON languages (code) WHERE deleted_at IS NULL',
  )
  await sql.query(`
    CREATE TRIGGER languages_set_updated_at
    BEFORE UPDATE ON languages
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at()
  `)

  await queryInterface.bulkInsert('languages', [
    {
      code: 'en',
      label: 'English',
      direction: 'ltr',
      enabled: true,
      sort_order: 1,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
    },
    {
      code: 'ar',
      label: 'العربية',
      direction: 'rtl',
      enabled: true,
      sort_order: 2,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
    },
  ])
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.sequelize.query('DROP TRIGGER IF EXISTS languages_set_updated_at ON languages')
  await queryInterface.sequelize.query('DROP INDEX IF EXISTS languages_code_live_idx')
  await queryInterface.dropTable('languages')
}
