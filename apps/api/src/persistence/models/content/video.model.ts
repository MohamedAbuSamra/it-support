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

export class Video extends Model<InferAttributes<Video>, InferCreationAttributes<Video>> {
  declare id: CreationOptional<number>
  declare slug: string
  declare moduleId: number
  declare solutionId: number
  declare title: string
  declare description: string
  declare thumbnail: string
  declare videoUrl: string
  declare durationMinutes: number
  declare difficulty: string
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
}

export function initVideo(sequelize: Sequelize): typeof Video {
  Video.init(
    {
      id: serialId(),
      slug: { ...slugColumn(), validate: { is: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ } },
      moduleId: foreignKey('modules'),
      solutionId: foreignKey('solutions'),
      title: requiredString(120),
      description: requiredText(),
      thumbnail: requiredString(500),
      videoUrl: requiredString(500),
      durationMinutes: requiredInt(),
      difficulty: {
        ...difficultyColumn(),
        validate: { isIn: [['beginner', 'intermediate', 'advanced']] },
      },
      ...timestampFields(),
    },
    tableOptions(sequelize, 'videos'),
  )
  return Video
}
