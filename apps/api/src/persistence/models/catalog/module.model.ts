import { DataTypes, Model, type InferAttributes, type CreationOptional,
  type InferCreationAttributes, type Sequelize } from 'sequelize'
import { foreignKey, requiredString, requiredText, serialId, slugColumn, timestampFields } from '../../shared/columns.js'
import { tableOptions } from '../shared/options.js'

export class CatalogModule extends Model<
  InferAttributes<CatalogModule>,
  InferCreationAttributes<CatalogModule>
> {
  declare id: CreationOptional<number>
  declare slug: string
  declare title: string
  declare description: string
  declare icon: string
  declare color: string
  declare solutionId: number
  declare sortOrder: number
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
}

export function initCatalogModule(sequelize: Sequelize): typeof CatalogModule {
  CatalogModule.init(
    {
      id: serialId(),
      slug: { ...slugColumn(), validate: { is: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ } },
      title: requiredString(120),
      description: requiredText(),
      icon: requiredString(40),
      color: requiredString(32),
      solutionId: foreignKey('solutions'),
      sortOrder: { type: DataTypes.INTEGER, allowNull: false },
      ...timestampFields(),
    },
    tableOptions(sequelize, 'modules'),
  )
  return CatalogModule
}
