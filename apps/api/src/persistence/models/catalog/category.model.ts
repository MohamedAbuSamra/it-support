import { Model, type InferAttributes, type CreationOptional,
  type InferCreationAttributes, type Sequelize } from 'sequelize'
import { requiredString, requiredText, serialId, slugColumn, timestampFields } from '../../shared/columns.js'
import { tableOptions } from '../shared/options.js'

export class Category extends Model<InferAttributes<Category>, InferCreationAttributes<Category>> {
  declare id: CreationOptional<number>
  declare name: string
  declare slug: string
  declare description: string
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
}

export function initCategory(sequelize: Sequelize): typeof Category {
  Category.init(
    {
      id: serialId(),
      name: requiredString(120),
      slug: { ...slugColumn(), unique: true, validate: { is: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ } },
      description: requiredText(),
      ...timestampFields(),
    },
    tableOptions(sequelize, 'categories'),
  )
  return Category
}
