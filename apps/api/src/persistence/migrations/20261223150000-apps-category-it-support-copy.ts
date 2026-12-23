import type { QueryInterface } from 'sequelize'

export async function up(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.sequelize.query(`
    UPDATE categories
    SET description = 'Product apps in this IT support platform.',
        updated_at = CURRENT_TIMESTAMP
    WHERE slug = 'apps'
      AND deleted_at IS NULL
      AND description = 'Product apps in this help center.'
  `)
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.sequelize.query(`
    UPDATE categories
    SET description = 'Product apps in this help center.',
        updated_at = CURRENT_TIMESTAMP
    WHERE slug = 'apps'
      AND deleted_at IS NULL
      AND description = 'Product apps in this IT support platform.'
  `)
}
