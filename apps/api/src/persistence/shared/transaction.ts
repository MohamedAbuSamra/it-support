import type { Transaction } from 'sequelize'
import { getSequelize } from '../sequelize.js'

export async function withTransaction<T>(work: (transaction: Transaction) => Promise<T>): Promise<T> {
  return getSequelize().transaction(work)
}
