import {
  Model,
  type InferAttributes,
  type CreationOptional,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'
import {
  optionalForeignKey,
  requiredJsonObject,
  requiredString,
  requiredText,
  serialId,
  slugColumn,
  timestampFields,
} from '../../shared/columns.js'
import type { Category } from './category.model.js'
import { tableOptions } from '../shared/options.js'

export class Solution extends Model<InferAttributes<Solution>, InferCreationAttributes<Solution>> {
  declare id: CreationOptional<number>
  declare name: string
  declare names: Record<string, string>
  declare slug: string
  declare shortName: string
  declare tagline: string
  declare description: string
  declare accent: string
  declare logoUrl: string
  declare categoryId: number | null
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
  declare categoryRow?: Category
}

export function initSolution(sequelize: Sequelize): typeof Solution {
  Solution.init(
    {
      id: serialId(),
      name: requiredString(120),
      names: requiredJsonObject(),
      slug: { ...slugColumn(), validate: { is: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ } },
      shortName: requiredString(40),
      tagline: requiredString(200),
      description: requiredText(),
      accent: requiredString(32),
      logoUrl: requiredString(500),
      categoryId: optionalForeignKey('categories'),
      ...timestampFields(),
    },
    tableOptions(sequelize, 'solutions'),
  )
  return Solution
}
