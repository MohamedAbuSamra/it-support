import { Model, type InferAttributes, type CreationOptional,
  type InferCreationAttributes, type Sequelize } from 'sequelize'
import {
  difficultyColumn,
  foreignKey,
  requiredInt,
  requiredString,
  requiredText,
  serialId,
  slugColumn,
  timestampFields,
} from '../../shared/columns.js'
import { tableOptions } from '../shared/options.js'

export class Feature extends Model<InferAttributes<Feature>, InferCreationAttributes<Feature>> {
  declare id: CreationOptional<number>
  declare slug: string
  declare moduleId: number
  declare solutionId: number
  declare title: string
  declare shortDescription: string
  declare overview: string
  declare estimatedMinutes: number
  declare difficulty: string
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
}

export function initFeature(sequelize: Sequelize): typeof Feature {
  Feature.init(
    {
      id: serialId(),
      slug: { ...slugColumn(), validate: { is: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ } },
      moduleId: foreignKey('modules'),
      solutionId: foreignKey('solutions'),
      title: requiredString(120),
      shortDescription: requiredString(400),
      overview: requiredText(),
      estimatedMinutes: requiredInt(),
      difficulty: {
        ...difficultyColumn(),
        validate: { isIn: [['beginner', 'intermediate', 'advanced']] },
      },
      ...timestampFields(),
    },
    tableOptions(sequelize, 'features'),
  )
  return Feature
}
