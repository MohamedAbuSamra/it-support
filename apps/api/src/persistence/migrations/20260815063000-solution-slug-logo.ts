import type { QueryInterface } from 'sequelize'
import { requiredString, slugColumn } from '../shared/columns.js'

export async function up(queryInterface: QueryInterface): Promise<void> {
  const sql = queryInterface.sequelize

  await queryInterface.addColumn('solutions', 'slug', {
    ...slugColumn(),
    allowNull: true,
  })
  await queryInterface.addColumn('solutions', 'logo_url', {
    ...requiredString(500),
    allowNull: true,
  })

  await sql.query(`
    UPDATE solutions
    SET slug = 'app-' || id::text
    WHERE slug IS NULL
  `)
  await sql.query(`
    UPDATE solutions
    SET logo_url = 'https://placehold.co/80x80'
    WHERE logo_url IS NULL OR logo_url = ''
  `)

  await sql.query(`ALTER TABLE solutions ALTER COLUMN slug SET NOT NULL`)
  await sql.query(`ALTER TABLE solutions ALTER COLUMN logo_url SET NOT NULL`)
  await sql.query(
    'CREATE UNIQUE INDEX solutions_slug_live_idx ON solutions (slug) WHERE deleted_at IS NULL',
  )

  await sql.query(`
    INSERT INTO categories (name, slug, description, created_at, updated_at, deleted_at)
    SELECT 'Apps', 'apps', 'Product apps in this help center.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL
    WHERE NOT EXISTS (
      SELECT 1 FROM categories WHERE slug = 'apps' AND deleted_at IS NULL
    )
  `)
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.sequelize.query('DROP INDEX IF EXISTS solutions_slug_live_idx')
  await queryInterface.removeColumn('solutions', 'logo_url')
  await queryInterface.removeColumn('solutions', 'slug')
}
