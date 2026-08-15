import type { Sequelize } from 'sequelize'
import { Category, initCategory, CatalogModule, initCatalogModule, Solution, initSolution } from './catalog/index.js'
import {
  ContentBlock,
  ContentStep,
  Feature,
  FeatureOutcome,
  GettingStarted,
  Guide,
  ReleaseHighlight,
  ReleaseNote,
  Tag,
  Tagging,
  Video,
  initContentBlock,
  initContentStep,
  initFeature,
  initFeatureOutcome,
  initGettingStarted,
  initGuide,
  initReleaseHighlight,
  initReleaseNote,
  initTag,
  initTagging,
  initVideo,
} from './content/index.js'
import { Language, initLanguage } from './languages/index.js'
import { Session, initSession, User, initUser } from './auth/index.js'

export function initModels(sequelize: Sequelize): void {
  initUser(sequelize)
  initSession(sequelize)
  initLanguage(sequelize)
  initCategory(sequelize)
  initSolution(sequelize)
  initCatalogModule(sequelize)
  initFeature(sequelize)
  initGuide(sequelize)
  initVideo(sequelize)
  initReleaseNote(sequelize)
  initGettingStarted(sequelize)
  initTag(sequelize)
  initTagging(sequelize)
  initContentStep(sequelize)
  initContentBlock(sequelize)
  initFeatureOutcome(sequelize)
  initReleaseHighlight(sequelize)
  associateModels()
}

function associateModels(): void {
  User.hasMany(Session, { foreignKey: 'userId' })
  Session.belongsTo(User, { foreignKey: 'userId' })

  Category.hasMany(Solution, { foreignKey: 'categoryId' })
  Solution.belongsTo(Category, { foreignKey: 'categoryId', as: 'categoryRow' })

  Solution.hasMany(CatalogModule, { foreignKey: 'solutionId' })
  CatalogModule.belongsTo(Solution, { foreignKey: 'solutionId' })

  Solution.hasMany(Feature, { foreignKey: 'solutionId' })
  CatalogModule.hasMany(Feature, { foreignKey: 'moduleId' })
  Feature.belongsTo(Solution, { foreignKey: 'solutionId' })
  Feature.belongsTo(CatalogModule, { foreignKey: 'moduleId' })
  Feature.hasMany(FeatureOutcome, { foreignKey: 'featureId' })
  FeatureOutcome.belongsTo(Feature, { foreignKey: 'featureId' })

  Solution.hasMany(Guide, { foreignKey: 'solutionId' })
  CatalogModule.hasMany(Guide, { foreignKey: 'moduleId' })
  Guide.belongsTo(Solution, { foreignKey: 'solutionId' })
  Guide.belongsTo(CatalogModule, { foreignKey: 'moduleId' })

  Solution.hasMany(Video, { foreignKey: 'solutionId' })
  CatalogModule.hasMany(Video, { foreignKey: 'moduleId' })
  Video.belongsTo(Solution, { foreignKey: 'solutionId' })
  Video.belongsTo(CatalogModule, { foreignKey: 'moduleId' })

  Solution.hasMany(ReleaseNote, { foreignKey: 'solutionId' })
  ReleaseNote.belongsTo(Solution, { foreignKey: 'solutionId' })
  ReleaseNote.hasMany(ReleaseHighlight, { foreignKey: 'releaseNoteId' })
  ReleaseHighlight.belongsTo(ReleaseNote, { foreignKey: 'releaseNoteId' })

  Solution.hasMany(GettingStarted, { foreignKey: 'solutionId' })
  GettingStarted.belongsTo(Solution, { foreignKey: 'solutionId', as: 'solution' })

  Tag.hasMany(Tagging, { foreignKey: 'tagId' })
  Tagging.belongsTo(Tag, { foreignKey: 'tagId', as: 'tag' })
}

export {
  CatalogModule,
  Category,
  ContentBlock,
  ContentStep,
  Feature,
  FeatureOutcome,
  GettingStarted,
  Guide,
  Language,
  ReleaseHighlight,
  ReleaseNote,
  Session,
  Solution,
  Tag,
  Tagging,
  User,
  Video,
}
