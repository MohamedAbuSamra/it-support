import type { QueryInterface } from 'sequelize'
import { optionalDate } from '../shared/columns.js'

export async function up(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.addColumn('release_notes', 'next_release_at', optionalDate())
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.removeColumn('release_notes', 'next_release_at')
}
