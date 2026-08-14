import { describe, expect, it, vi } from 'vitest'
import { createCrudService } from './crud.service.js'
import { HttpError } from '../infrastructure/http.js'
import type { CrudRepository } from '../repositories/crud.js'

describe('createCrudService', () => {
  it('rejects non-admin writes', async () => {
    const repo: CrudRepository<{ id: number }, { name: string }> = {
      list: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      replace: vi.fn(),
      remove: vi.fn(),
    }
    const service = createCrudService(repo, { resourceName: 'Item' })
    await expect(service.create({ id: 1, name: 'Ada', email: 'a@b.c', role: 'user' }, { name: 'x' })).rejects.toBeInstanceOf(
      HttpError,
    )
    expect(repo.create).not.toHaveBeenCalled()
  })
})
