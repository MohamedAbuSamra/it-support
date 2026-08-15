import {
  DataTypes,
  Model,
  type InferAttributes,
  type CreationOptional,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'
import { foreignKey, tokenHashPk, timestampFields } from '../../shared/columns.js'
import { tableOptions } from '../shared/options.js'

export class Session extends Model<InferAttributes<Session>, InferCreationAttributes<Session>> {
  declare tokenHash: string
  declare userId: number
  declare expiresAt: Date
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
}

export function initSession(sequelize: Sequelize): typeof Session {
  Session.init(
    {
      tokenHash: tokenHashPk(),
      userId: foreignKey('users'),
      expiresAt: { type: DataTypes.DATE, allowNull: false },
      ...timestampFields(),
    },
    tableOptions(sequelize, 'sessions'),
  )
  return Session
}
