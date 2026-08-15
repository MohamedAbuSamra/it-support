import type { QueryInterface } from 'sequelize'
import { requiredString } from '../shared/columns.js'

export async function up(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.removeColumn('release_notes', 'version')
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.addColumn('release_notes', 'version', {
    ...requiredString(40),
    defaultValue: '1.0.0',
  })
}
