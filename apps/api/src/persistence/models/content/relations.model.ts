import {
  DataTypes,
  Model,
  type InferAttributes,
  type CreationOptional,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'
import { foreignKey, optionalString, requiredInt, requiredIntDefault, requiredJsonObject, requiredString, serialId, timestampFields } from '../../shared/columns.js'
import { tableOptions } from '../shared/options.js'

export class Tag extends Model<InferAttributes<Tag>, InferCreationAttributes<Tag>> {
  declare id: CreationOptional<number>
  declare name: string
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
}

export function initTag(sequelize: Sequelize): typeof Tag {
  Tag.init(
    {
      id: serialId(),
      name: { ...requiredString(80), unique: true },
      ...timestampFields(),
    },
    tableOptions(sequelize, 'tags'),
  )
  return Tag
}

export class Tagging extends Model<InferAttributes<Tagging>, InferCreationAttributes<Tagging>> {
  declare id: CreationOptional<number>
  declare tagId: number
  declare parentType: string
  declare parentId: number
  declare tag?: Tag
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
}

export function initTagging(sequelize: Sequelize): typeof Tagging {
  Tagging.init(
    {
      id: serialId(),
      tagId: foreignKey('tags'),
      parentType: { type: DataTypes.STRING(32), allowNull: false },
      parentId: requiredInt(),
      ...timestampFields(),
    },
    tableOptions(sequelize, 'taggings'),
  )
  return Tagging
}

export class ContentStep extends Model<
  InferAttributes<ContentStep>,
  InferCreationAttributes<ContentStep>
> {
  declare id: CreationOptional<number>
  declare parentType: string
  declare parentId: number
  declare title: string
  declare description: string
  declare sortOrder: number
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
}

export function initContentStep(sequelize: Sequelize): typeof ContentStep {
  ContentStep.init(
    {
      id: serialId(),
      parentType: { type: DataTypes.STRING(32), allowNull: false },
      parentId: requiredInt(),
      title: { type: DataTypes.STRING(200), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: false },
      sortOrder: { type: DataTypes.INTEGER, allowNull: false },
      ...timestampFields(),
    },
    tableOptions(sequelize, 'content_steps'),
  )
  return ContentStep
}

export class FeatureOutcome extends Model<
  InferAttributes<FeatureOutcome>,
  InferCreationAttributes<FeatureOutcome>
> {
  declare id: CreationOptional<number>
  declare featureId: number
  declare body: string
  declare sortOrder: number
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
}

export function initFeatureOutcome(sequelize: Sequelize): typeof FeatureOutcome {
  FeatureOutcome.init(
    {
      id: serialId(),
      featureId: {
        ...foreignKey('features'),
        onDelete: 'CASCADE',
      },
      body: { type: DataTypes.TEXT, allowNull: false },
      sortOrder: { type: DataTypes.INTEGER, allowNull: false },
      ...timestampFields(),
    },
    tableOptions(sequelize, 'feature_outcomes'),
  )
  return FeatureOutcome
}

export class ReleaseHighlight extends Model<
  InferAttributes<ReleaseHighlight>,
  InferCreationAttributes<ReleaseHighlight>
> {
  declare id: CreationOptional<number>
  declare releaseNoteId: number
  declare body: string
  declare sortOrder: number
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
}

export function initReleaseHighlight(sequelize: Sequelize): typeof ReleaseHighlight {
  ReleaseHighlight.init(
    {
      id: serialId(),
      releaseNoteId: {
        ...foreignKey('release_notes'),
        onDelete: 'CASCADE',
      },
      body: { type: DataTypes.TEXT, allowNull: false },
      sortOrder: { type: DataTypes.INTEGER, allowNull: false },
      ...timestampFields(),
    },
    tableOptions(sequelize, 'release_highlights'),
  )
  return ReleaseHighlight
}

export class ContentBlock extends Model<
  InferAttributes<ContentBlock>,
  InferCreationAttributes<ContentBlock>
> {
  declare id: CreationOptional<number>
  declare parentType: string
  declare parentId: number
  declare kind: string
  declare sortOrder: number
  declare titles: Record<string, string>
  declare body: Record<string, string>
  declare mediaUrl: string | null
  declare mediaWidth: CreationOptional<number>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare deletedAt: CreationOptional<Date | null>
}

export function initContentBlock(sequelize: Sequelize): typeof ContentBlock {
  ContentBlock.init(
    {
      id: serialId(),
      parentType: requiredString(32),
      parentId: requiredInt(),
      kind: {
        ...requiredString(16),
        validate: { isIn: [['text', 'step', 'image', 'video']] },
      },
      sortOrder: requiredInt(),
      titles: requiredJsonObject(),
      body: requiredJsonObject(),
      mediaUrl: optionalString(500),
      mediaWidth: {
        ...requiredIntDefault(100),
        validate: { min: 20, max: 100 },
      },
      ...timestampFields(),
    },
    tableOptions(sequelize, 'content_blocks'),
  )
  return ContentBlock
}
