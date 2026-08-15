import {
  DataTypes,
  Model,
  type InferAttributes,
  type CreationOptional,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'
import { optionalString, requiredString, serialId, timestampFields } from '../../shared/columns.js'
import { tableOptions } from '../shared/options.js'

export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<number>
  declare name: string
  declare email: string
  declare passwordHash: string | null
  declare role: string
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
}

export function initUser(sequelize: Sequelize): typeof User {
  User.init(
    {
      id: serialId(),
      name: requiredString(120),
      email: {
        ...requiredString(),
        unique: true,
        validate: { isEmail: true },
      },
      passwordHash: optionalString(),
      role: {
        type: DataTypes.STRING(32),
        allowNull: false,
        defaultValue: 'content',
        validate: { isIn: [['admin', 'content']] },
      },
      ...timestampFields(),
    },
    tableOptions(sequelize, 'users'),
  )
  return User
}
