import { describe, expect, it, vi } from 'vitest'
import { createCrudService } from './crud.service.js'
import { HttpError } from '../../infrastructure/http/index.js'
import type { CrudRepository } from '../../repositories/shared/index.js'

describe('createCrudService', () => {
  const repo: CrudRepository<{ id: number }, { name: string }> = {
    list: vi.fn(),
    findById: vi.fn(),
    create: vi.fn().mockResolvedValue({ id: 1 }),
    replace: vi.fn(),
    remove: vi.fn(),
  }

  it('rejects signed-out writes', async () => {
    const service = createCrudService(repo, { resourceName: 'Item' })
    await expect(service.create(null, { name: 'x' })).rejects.toBeInstanceOf(HttpError)
    expect(repo.create).not.toHaveBeenCalled()
  })

  it('allows content writers to create', async () => {
    const service = createCrudService(repo, { resourceName: 'Item' })
    await expect(
      service.create({ id: 1, name: 'Ada', email: 'a@b.c', role: 'content' }, { name: 'x' }),
    ).resolves.toEqual({ id: 1 })
    expect(repo.create).toHaveBeenCalledOnce()
  })
})
