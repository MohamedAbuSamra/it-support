import type { QueryInterface } from 'sequelize'
import {
  createdAtColumn,
  deletedAtColumn,
  foreignKey,
  optionalString,
  requiredInt,
  requiredJsonObject,
  requiredString,
  serialId,
  slugColumn,
  updatedAtColumn,
} from '../shared/columns.js'

export async function up(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.createTable('getting_started', {
    id: serialId(),
    solution_id: foreignKey('solutions'),
    name: requiredString(120),
    names: requiredJsonObject(),
    slug: slugColumn(),
    created_at: createdAtColumn(),
    updated_at: updatedAtColumn(),
    deleted_at: deletedAtColumn(),
  })

  await queryInterface.createTable('content_blocks', {
    id: serialId(),
    parent_type: requiredString(32),
    parent_id: requiredInt(),
    kind: requiredString(16),
    sort_order: requiredInt(),
    titles: requiredJsonObject(),
    body: requiredJsonObject(),
    media_url: optionalString(500),
    created_at: createdAtColumn(),
    updated_at: updatedAtColumn(),
    deleted_at: deletedAtColumn(),
  })

  const sql = queryInterface.sequelize
  await sql.query(
    'CREATE UNIQUE INDEX getting_started_solution_slug_live_idx ON getting_started (solution_id, slug) WHERE deleted_at IS NULL',
  )
  await sql.query(
    'CREATE INDEX content_blocks_parent_idx ON content_blocks (parent_type, parent_id)',
  )
  await sql.query(`
    CREATE TRIGGER getting_started_set_updated_at
    BEFORE UPDATE ON getting_started
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at()
  `)
  await sql.query(`
    CREATE TRIGGER content_blocks_set_updated_at
    BEFORE UPDATE ON content_blocks
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at()
  `)
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  const sql = queryInterface.sequelize
  await sql.query('DROP TRIGGER IF EXISTS content_blocks_set_updated_at ON content_blocks')
  await sql.query('DROP TRIGGER IF EXISTS getting_started_set_updated_at ON getting_started')
  await sql.query('DROP INDEX IF EXISTS content_blocks_parent_idx')
  await sql.query('DROP INDEX IF EXISTS getting_started_solution_slug_live_idx')
  await queryInterface.dropTable('content_blocks')
  await queryInterface.dropTable('getting_started')
}
