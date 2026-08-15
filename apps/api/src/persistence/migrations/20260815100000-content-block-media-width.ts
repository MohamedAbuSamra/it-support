import type { QueryInterface } from 'sequelize'
import { requiredIntDefault } from '../shared/columns.js'

export async function up(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.addColumn('content_blocks', 'media_width', requiredIntDefault(100))
  await queryInterface.sequelize.query(`
    ALTER TABLE content_blocks
    ADD CONSTRAINT content_blocks_media_width_chk
    CHECK (media_width BETWEEN 20 AND 100)
  `)
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.sequelize.query(
    'ALTER TABLE content_blocks DROP CONSTRAINT IF EXISTS content_blocks_media_width_chk',
  )
  await queryInterface.removeColumn('content_blocks', 'media_width')
}
