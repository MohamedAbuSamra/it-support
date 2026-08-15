import type { QueryInterface } from 'sequelize'
import { DataTypes } from 'sequelize'
import {
  createdAtColumn,
  difficultyColumn,
  foreignKey,
  optionalForeignKey,
  optionalString,
  requiredInt,
  requiredString,
  requiredText,
  serialId,
  slugColumn,
  tokenHashPk,
  updatedAtColumn,
} from '../shared/columns.js'

const tables = [
  'release_highlights',
  'feature_outcomes',
  'content_steps',
  'taggings',
  'tags',
  'sessions',
  'videos',
  'guides',
  'features',
  'release_notes',
  'modules',
  'solutions',
  'categories',
  'users',
] as const

export async function up(queryInterface: QueryInterface): Promise<void> {
  for (const table of tables) {
    await queryInterface.dropTable(table, { cascade: true })
  }
  await queryInterface.sequelize.query('DELETE FROM "SequelizeMeta"')

  await queryInterface.createTable('users', {
    id: serialId(),
    name: requiredString(120),
    email: { ...requiredString(), unique: true },
    password_hash: optionalString(),
    role: { ...requiredString(32), defaultValue: 'admin' },
    created_at: createdAtColumn(),
  })

  await queryInterface.createTable('categories', {
    id: serialId(),
    name: requiredString(120),
    slug: { ...slugColumn(), unique: true },
    description: requiredText(),
  })

  await queryInterface.createTable('solutions', {
    id: serialId(),
    name: requiredString(120),
    short_name: requiredString(40),
    tagline: requiredString(200),
    description: requiredText(),
    accent: requiredString(32),
    category_id: optionalForeignKey('categories'),
    created_at: createdAtColumn(),
    updated_at: updatedAtColumn(),
  })
  await queryInterface.addIndex('solutions', ['category_id'], { name: 'solutions_category_id_idx' })

  await queryInterface.createTable('modules', {
    id: serialId(),
    slug: slugColumn(),
    title: requiredString(120),
    description: requiredText(),
    icon: requiredString(40),
    color: requiredString(32),
    solution_id: foreignKey('solutions'),
    sort_order: requiredInt(),
    created_at: createdAtColumn(),
  })
  await queryInterface.addIndex('modules', ['solution_id', 'slug'], {
    unique: true,
    name: 'modules_solution_slug_idx',
  })

  await createContentTable(queryInterface, 'features', {
    short_description: requiredString(400),
    overview: requiredText(),
    estimated_minutes: requiredInt(),
  })
  await createContentTable(queryInterface, 'guides', {
    description: requiredText(),
    content: requiredText(),
    estimated_minutes: requiredInt(),
  })
  await createContentTable(queryInterface, 'videos', {
    description: requiredText(),
    thumbnail: requiredString(500),
    video_url: requiredString(500),
    duration_minutes: requiredInt(),
  })

  await queryInterface.createTable('release_notes', {
    id: serialId(),
    slug: slugColumn(),
    solution_id: foreignKey('solutions'),
    version: requiredString(40),
    title: requiredString(120),
    summary: requiredText(),
    body: requiredText(),
    estimated_minutes: requiredInt(),
    published_at: { type: DataTypes.DATE, allowNull: false },
    created_at: createdAtColumn(),
    updated_at: updatedAtColumn(),
  })
  await queryInterface.addIndex('release_notes', ['solution_id', 'slug'], {
    unique: true,
    name: 'release_notes_solution_slug_idx',
  })

  await queryInterface.createTable('tags', {
    id: serialId(),
    name: { ...requiredString(80), unique: true },
  })

  await queryInterface.createTable('taggings', {
    id: serialId(),
    tag_id: foreignKey('tags'),
    parent_type: requiredString(32),
    parent_id: requiredInt(),
  })
  await queryInterface.addIndex('taggings', ['parent_type', 'parent_id'], {
    name: 'taggings_parent_idx',
  })
  await queryInterface.addIndex('taggings', ['tag_id', 'parent_type', 'parent_id'], {
    unique: true,
    name: 'taggings_unique_idx',
  })

  await queryInterface.createTable('content_steps', {
    id: serialId(),
    parent_type: requiredString(32),
    parent_id: requiredInt(),
    title: requiredString(200),
    description: requiredText(),
    sort_order: requiredInt(),
  })
  await queryInterface.addIndex('content_steps', ['parent_type', 'parent_id'], {
    name: 'content_steps_parent_idx',
  })

  await queryInterface.createTable('feature_outcomes', {
    id: serialId(),
    feature_id: {
      ...foreignKey('features'),
      onDelete: 'CASCADE',
    },
    body: requiredText(),
    sort_order: requiredInt(),
  })

  await queryInterface.createTable('release_highlights', {
    id: serialId(),
    release_note_id: {
      ...foreignKey('release_notes'),
      onDelete: 'CASCADE',
    },
    body: requiredText(),
    sort_order: requiredInt(),
  })

  await queryInterface.createTable('sessions', {
    token_hash: tokenHashPk(),
    user_id: foreignKey('users'),
    expires_at: { type: DataTypes.DATE, allowNull: false },
  })
  await queryInterface.addIndex('sessions', ['user_id'], { name: 'sessions_user_id_idx' })
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  for (const table of tables) {
    await queryInterface.dropTable(table, { cascade: true })
  }
}

async function createContentTable(
  queryInterface: QueryInterface,
  table: string,
  extra: Record<string, unknown>,
): Promise<void> {
  await queryInterface.createTable(table, {
    id: serialId(),
    slug: slugColumn(),
    module_id: foreignKey('modules'),
    solution_id: foreignKey('solutions'),
    title: requiredString(120),
    difficulty: difficultyColumn(),
    created_at: createdAtColumn(),
    updated_at: updatedAtColumn(),
    ...extra,
  })
  await queryInterface.addIndex(table, ['module_id', 'slug'], {
    unique: true,
    name: `${table}_module_slug_idx`,
  })
  await queryInterface.addIndex(table, ['module_id'], { name: `${table}_module_id_idx` })
}
