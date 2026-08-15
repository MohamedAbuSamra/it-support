import { describe, expect, it } from 'vitest'
import type { Sequelize } from 'sequelize'
import { tableOptions } from '../models/shared/options.js'

describe('tableOptions', () => {
  it('enables timestamps and paranoid soft delete', () => {
    const options = tableOptions({} as Sequelize, 'users')
    expect(options.timestamps).toBe(true)
    expect(options.paranoid).toBe(true)
    expect(options.underscored).toBe(true)
  })
})
