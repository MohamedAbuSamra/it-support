import type { QueryInterface } from 'sequelize'
import { requiredJsonObject } from '../shared/columns.js'

export async function up(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.addColumn('solutions', 'names', {
    ...requiredJsonObject(),
    allowNull: true,
  })

  const sql = queryInterface.sequelize
  await sql.query(`
    UPDATE solutions
    SET names = jsonb_build_object('en', name)
    WHERE names IS NULL OR names = '{}'::jsonb
  `)
  await sql.query(`ALTER TABLE solutions ALTER COLUMN names SET NOT NULL`)
  await sql.query(`ALTER TABLE solutions ALTER COLUMN names SET DEFAULT '{}'::jsonb`)
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.removeColumn('solutions', 'names')
}
