import {
  Model,
  type InferAttributes,
  type CreationOptional,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'
import { optionalForeignKey, requiredString, requiredText, serialId, timestampFields } from '../columns.js'
import type { Category } from './category.model.js'
import { tableOptions } from './options.js'

export class Solution extends Model<InferAttributes<Solution>, InferCreationAttributes<Solution>> {
  declare id: CreationOptional<number>
  declare name: string
  declare shortName: string
  declare tagline: string
  declare description: string
  declare accent: string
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
      shortName: requiredString(40),
      tagline: requiredString(200),
      description: requiredText(),
      accent: requiredString(32),
      categoryId: optionalForeignKey('categories'),
      ...timestampFields(),
    },
    tableOptions(sequelize, 'solutions'),
  )
  return Solution
}
