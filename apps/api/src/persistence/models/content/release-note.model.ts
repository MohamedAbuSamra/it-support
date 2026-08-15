import { DataTypes, Model, type InferAttributes, type CreationOptional,
  type InferCreationAttributes, type Sequelize } from 'sequelize'
import { foreignKey, optionalDate, requiredInt, requiredString, requiredText, serialId, slugColumn, timestampFields } from '../../shared/columns.js'
import { tableOptions } from '../shared/options.js'

export class ReleaseNote extends Model<
  InferAttributes<ReleaseNote>,
  InferCreationAttributes<ReleaseNote>
> {
  declare id: CreationOptional<number>
  declare slug: string
  declare solutionId: number
  declare title: string
  declare summary: string
  declare body: string
  declare estimatedMinutes: number
  declare publishedAt: Date
  declare nextReleaseAt: Date | null
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
}

export function initReleaseNote(sequelize: Sequelize): typeof ReleaseNote {
  ReleaseNote.init(
    {
      id: serialId(),
      slug: { ...slugColumn(), validate: { is: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ } },
      solutionId: foreignKey('solutions'),
      title: requiredString(120),
      summary: requiredText(),
      body: requiredText(),
      estimatedMinutes: requiredInt(),
      publishedAt: { type: DataTypes.DATE, allowNull: false },
      nextReleaseAt: optionalDate(),
      ...timestampFields(),
    },
    tableOptions(sequelize, 'release_notes'),
  )
  return ReleaseNote
}
