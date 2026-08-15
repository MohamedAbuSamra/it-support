import type { Transaction } from 'sequelize'
import type { EntityId } from '@aumet-help/shared'
import { Session } from '../../persistence/models/index.js'

export interface SessionRow {
  tokenHash: string
  userId: EntityId
  expiresAt: Date
}

function toRow(session: Session): SessionRow {
  return {
    tokenHash: session.tokenHash,
    userId: session.userId,
    expiresAt: session.expiresAt,
  }
}

export function createSessionRepository() {
  return {
    async findByTokenHash(tokenHash: string): Promise<SessionRow | undefined> {
      const session = await Session.findByPk(tokenHash)
      return session ? toRow(session) : undefined
    },
    async insert(row: SessionRow, transaction?: Transaction): Promise<void> {
      await Session.create(row, { transaction })
    },
    async deleteByTokenHash(tokenHash: string, transaction?: Transaction): Promise<void> {
      await Session.destroy({ where: { tokenHash }, transaction })
    },
  }
}

export type SessionRepository = ReturnType<typeof createSessionRepository>
