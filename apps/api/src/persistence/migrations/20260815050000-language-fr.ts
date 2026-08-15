import type { QueryInterface } from 'sequelize'

export async function up(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.bulkInsert('languages', [
    {
      code: 'fr',
      label: 'Français',
      direction: 'ltr',
      enabled: true,
      sort_order: 3,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
    },
  ])
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.bulkDelete('languages', { code: 'fr' })
}
