import type { QueryInterface } from 'sequelize'

const tables = [
  'users',
  'categories',
  'solutions',
  'modules',
  'features',
  'guides',
  'videos',
  'release_notes',
  'tags',
  'taggings',
  'content_steps',
  'feature_outcomes',
  'release_highlights',
  'sessions',
] as const

const missingCreatedAt = [
  'categories',
  'tags',
  'taggings',
  'content_steps',
  'feature_outcomes',
  'release_highlights',
  'sessions',
] as const

const missingUpdatedAt = [
  'users',
  'categories',
  'modules',
  'tags',
  'taggings',
  'content_steps',
  'feature_outcomes',
  'release_highlights',
  'sessions',
] as const

export async function up(queryInterface: QueryInterface): Promise<void> {
  const sql = queryInterface.sequelize

  for (const table of missingCreatedAt) {
    await sql.query(
      `ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP`,
    )
  }
  for (const table of missingUpdatedAt) {
    await sql.query(
      `ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP`,
    )
  }
  for (const table of tables) {
    await sql.query(`ALTER TABLE "${table}" ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP`)
    await sql.query(`ALTER TABLE "${table}" ALTER COLUMN updated_at SET DEFAULT CURRENT_TIMESTAMP`)
    await sql.query(
      `ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE`,
    )
  }

  await sql.query(`
    CREATE OR REPLACE FUNCTION set_updated_at()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = CURRENT_TIMESTAMP;
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql
  `)
  for (const table of tables) {
    await sql.query(`DROP TRIGGER IF EXISTS ${table}_set_updated_at ON "${table}"`)
    await sql.query(`
      CREATE TRIGGER ${table}_set_updated_at
      BEFORE UPDATE ON "${table}"
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at()
    `)
  }

  await sql.query('ALTER TABLE users DROP CONSTRAINT IF EXISTS users_email_key')
  await sql.query('ALTER TABLE categories DROP CONSTRAINT IF EXISTS categories_slug_key')
  await sql.query('ALTER TABLE tags DROP CONSTRAINT IF EXISTS tags_name_key')
  await sql.query('DROP INDEX IF EXISTS modules_solution_slug_idx')
  await sql.query('DROP INDEX IF EXISTS features_module_slug_idx')
  await sql.query('DROP INDEX IF EXISTS guides_module_slug_idx')
  await sql.query('DROP INDEX IF EXISTS videos_module_slug_idx')
  await sql.query('DROP INDEX IF EXISTS release_notes_solution_slug_idx')
  await sql.query('DROP INDEX IF EXISTS taggings_unique_idx')

  await sql.query(
    'CREATE UNIQUE INDEX IF NOT EXISTS users_email_live_idx ON users (email) WHERE deleted_at IS NULL',
  )
  await sql.query(
    'CREATE UNIQUE INDEX IF NOT EXISTS categories_slug_live_idx ON categories (slug) WHERE deleted_at IS NULL',
  )
  await sql.query(
    'CREATE UNIQUE INDEX IF NOT EXISTS tags_name_live_idx ON tags (name) WHERE deleted_at IS NULL',
  )
  await sql.query(
    'CREATE UNIQUE INDEX IF NOT EXISTS modules_solution_slug_live_idx ON modules (solution_id, slug) WHERE deleted_at IS NULL',
  )
  await sql.query(
    'CREATE UNIQUE INDEX IF NOT EXISTS features_module_slug_live_idx ON features (module_id, slug) WHERE deleted_at IS NULL',
  )
  await sql.query(
    'CREATE UNIQUE INDEX IF NOT EXISTS guides_module_slug_live_idx ON guides (module_id, slug) WHERE deleted_at IS NULL',
  )
  await sql.query(
    'CREATE UNIQUE INDEX IF NOT EXISTS videos_module_slug_live_idx ON videos (module_id, slug) WHERE deleted_at IS NULL',
  )
  await sql.query(
    'CREATE UNIQUE INDEX IF NOT EXISTS release_notes_solution_slug_live_idx ON release_notes (solution_id, slug) WHERE deleted_at IS NULL',
  )
  await sql.query(
    'CREATE UNIQUE INDEX IF NOT EXISTS taggings_unique_live_idx ON taggings (tag_id, parent_type, parent_id) WHERE deleted_at IS NULL',
  )
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  const sql = queryInterface.sequelize
  for (const table of tables) {
    await sql.query(`DROP TRIGGER IF EXISTS ${table}_set_updated_at ON "${table}"`)
  }
  await sql.query('DROP FUNCTION IF EXISTS set_updated_at()')
  await sql.query('DROP INDEX IF EXISTS users_email_live_idx')
  await sql.query('DROP INDEX IF EXISTS categories_slug_live_idx')
  await sql.query('DROP INDEX IF EXISTS tags_name_live_idx')
  await sql.query('DROP INDEX IF EXISTS modules_solution_slug_live_idx')
  await sql.query('DROP INDEX IF EXISTS features_module_slug_live_idx')
  await sql.query('DROP INDEX IF EXISTS guides_module_slug_live_idx')
  await sql.query('DROP INDEX IF EXISTS videos_module_slug_live_idx')
  await sql.query('DROP INDEX IF EXISTS release_notes_solution_slug_live_idx')
  await sql.query('DROP INDEX IF EXISTS taggings_unique_live_idx')
  for (const table of tables) {
    await sql.query(`ALTER TABLE "${table}" DROP COLUMN IF EXISTS deleted_at`)
  }
}
