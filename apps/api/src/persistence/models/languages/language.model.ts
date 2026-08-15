import {
  Model,
  type InferAttributes,
  type CreationOptional,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'
import {
  requiredBoolean,
  requiredInt,
  requiredString,
  serialId,
  timestampFields,
} from '../../shared/columns.js'
import { tableOptions } from '../shared/options.js'

export class Language extends Model<InferAttributes<Language>, InferCreationAttributes<Language>> {
  declare id: CreationOptional<number>
  declare code: string
  declare label: string
  declare direction: string
  declare enabled: boolean
  declare sortOrder: number
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
}

export function initLanguage(sequelize: Sequelize): typeof Language {
  Language.init(
    {
      id: serialId(),
      code: {
        ...requiredString(16),
        validate: { is: /^[a-z]{2}(?:-[a-z]{2})?$/ },
      },
      label: requiredString(120),
      direction: {
        ...requiredString(3),
        validate: { isIn: [['ltr', 'rtl']] },
      },
      enabled: requiredBoolean(true),
      sortOrder: requiredInt(),
      ...timestampFields(),
    },
    tableOptions(sequelize, 'languages'),
  )
  return Language
}
