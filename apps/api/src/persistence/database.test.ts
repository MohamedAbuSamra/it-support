import { randomBytes } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { ApiEnv } from '../infrastructure/env/index.js'
import { closeDatabase, createDatabase } from './sequelize.js'
import { createCategoryRepository } from '../repositories/catalog/index.js'
import { createSolutionRepository } from '../repositories/catalog/index.js'
import { createGettingStartedRepository } from '../repositories/content/index.js'

const databaseUrl = process.env.DATABASE_URL

describe.skipIf(!databaseUrl)('normalized catalog persistence', () => {
  const suffix = randomBytes(4).toString('hex')
  const env: ApiEnv = {
    NODE_ENV: 'test',
    PORT: 4000,
    HOST: '127.0.0.1',
    WEB_ORIGIN: 'http://127.0.0.1:3000',
    DATABASE_URL: databaseUrl ?? 'postgresql://127.0.0.1:5432/unused',
    DATABASE_SSL: false,
    DATABASE_SSL_REJECT_UNAUTHORIZED: false,
    COOKIE_SECURE: false,
    S3_FORCE_PATH_STYLE: false,
  }

  beforeAll(async () => {
    await createDatabase(env)
  })

  afterAll(async () => {
    await closeDatabase()
  })

  it('creates a category and a solution with categoryId', async () => {
    const categories = createCategoryRepository()
    const solutions = createSolutionRepository()
    const category = await categories.create({
      name: 'Commerce',
      slug: `commerce-${suffix}`,
      description: 'Trading apps',
    })
    const solution = await solutions.create({
      name: 'Pulse',
      slug: `pulse-${suffix}`,
      shortName: 'Pulse',
      tagline: 'Ops hub',
      description: 'Internal ops',
      accent: '#04bca6',
      names: { en: 'Pulse' },
      logoUrl: 'https://placehold.co/80x80',
      categoryId: category.id,
    })
    expect(solution.categoryId).toBe(category.id)
    expect(solution.category).toBe('Commerce')
    expect(solution.names).toEqual({ en: 'Pulse' })
    const page = await solutions.list({ page: 1, limit: 20 })
    expect(page.meta.total).toBeGreaterThanOrEqual(1)
    expect(page.data.some((row) => row.id === solution.id)).toBe(true)
  })

  it('soft-deletes a category instead of removing the row', async () => {
    const { Category } = await import('./models/index.js')
    const categories = createCategoryRepository()
    const category = await categories.create({
      name: 'Retired',
      slug: `retired-${suffix}`,
      description: 'Gone',
    })
    expect(await categories.remove(category.id)).toBe(true)
    expect(await categories.findById(category.id)).toBeUndefined()
    const stored = await Category.findByPk(category.id, { paranoid: false })
    expect(stored?.deletedAt).toBeInstanceOf(Date)
  })

  it('stores getting started articles with ordered content blocks', async () => {
    const categories = createCategoryRepository()
    const solutions = createSolutionRepository()
    const articles = createGettingStartedRepository()
    const category = await categories.create({
      name: 'Ops',
      slug: `ops-${suffix}`,
      description: 'Ops apps',
    })
    const solution = await solutions.create({
      name: 'Pulse',
      slug: `pulse-gs-${suffix}`,
      shortName: 'Pulse',
      tagline: 'Ops hub',
      description: 'Internal ops',
      accent: '#04bca6',
      names: { en: 'Pulse' },
      logoUrl: 'https://placehold.co/80x80',
      categoryId: category.id,
    })
    const created = await articles.create({
      name: 'Welcome',
      names: { en: 'Welcome', ar: 'مرحبا' },
      slug: `welcome-${suffix}`,
      solutionId: solution.id,
      blocks: [
        { kind: 'text', titles: {}, body: { en: 'Install Pulse.' }, mediaUrl: '' },
        {
          kind: 'step',
          titles: { en: 'Open the app' },
          body: { en: 'Tap the icon.' },
          mediaUrl: '',
        },
      ],
    })
    expect(created.solutionId).toBe(solution.id)
    expect(created.blocks).toHaveLength(2)
    expect(created.blocks[0]?.kind).toBe('text')
    expect(created.blocks[1]?.body.en).toBe('Tap the icon.')

    const replaced = await articles.replace(created.id, {
      name: 'Welcome',
      names: { en: 'Welcome' },
      slug: `welcome-${suffix}`,
      solutionId: solution.id,
      blocks: [{ kind: 'image', titles: {}, body: {}, mediaUrl: 'https://example.com/a.png', mediaWidth: 50 }],
    })
    expect(replaced?.blocks).toHaveLength(1)
    expect(replaced?.blocks[0]?.kind).toBe('image')
    expect(replaced?.blocks[0]?.mediaWidth).toBe(50)
  })
})
