import type { EntityId } from '@aumet-help/shared'
import { User } from '../../persistence/models/index.js'

export interface UserRow {
  id: EntityId
  name: string
  email: string
  passwordHash: string | null
  role: string
  createdAt: Date
}

function toRow(user: User): UserRow {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    passwordHash: user.passwordHash,
    role: user.role,
    createdAt: user.createdAt,
  }
}

export function createUserRepository() {
  return {
    async findByEmail(email: string): Promise<UserRow | undefined> {
      const user = await User.findOne({ where: { email } })
      return user ? toRow(user) : undefined
    },
    async findById(id: EntityId): Promise<UserRow | undefined> {
      const user = await User.findByPk(id)
      return user ? toRow(user) : undefined
    },
    async insert(row: Omit<UserRow, 'id' | 'createdAt'>): Promise<UserRow> {
      const user = await User.create(row)
      return toRow(user)
    },
    async setPasswordIfEmpty(id: EntityId, passwordHash: string): Promise<boolean> {
      const [updated] = await User.update(
        { passwordHash },
        { where: { id, passwordHash: null } },
      )
      return updated === 1
    },
    async countByRole(role: string): Promise<number> {
      return User.count({ where: { role } })
    },
  }
}

export type UserRepository = ReturnType<typeof createUserRepository>
