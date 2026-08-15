import {
  Model,
  type InferAttributes,
  type CreationOptional,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'
import {
  foreignKey,
  requiredJsonObject,
  requiredString,
  serialId,
  slugColumn,
  timestampFields,
} from '../../shared/columns.js'
import type { Solution } from '../catalog/solution.model.js'
import { tableOptions } from '../shared/options.js'

export class GettingStarted extends Model<
  InferAttributes<GettingStarted>,
  InferCreationAttributes<GettingStarted>
> {
  declare id: CreationOptional<number>
  declare solutionId: number
  declare name: string
  declare names: Record<string, string>
  declare slug: string
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
  declare solution?: Solution
}

export function initGettingStarted(sequelize: Sequelize): typeof GettingStarted {
  GettingStarted.init(
    {
      id: serialId(),
      solutionId: foreignKey('solutions'),
      name: requiredString(120),
      names: requiredJsonObject(),
      slug: { ...slugColumn(), validate: { is: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ } },
      ...timestampFields(),
    },
    tableOptions(sequelize, 'getting_started'),
  )
  return GettingStarted
}
