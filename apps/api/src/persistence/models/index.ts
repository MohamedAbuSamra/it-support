import type { Sequelize } from 'sequelize'
import { Category, initCategory } from './category.model.js'
import { Feature, initFeature } from './feature.model.js'
import { Guide, initGuide } from './guide.model.js'
import { Language, initLanguage } from './language.model.js'
import { CatalogModule, initCatalogModule } from './module.model.js'
import { ReleaseNote, initReleaseNote } from './release-note.model.js'
import {
  ContentStep,
  FeatureOutcome,
  ReleaseHighlight,
  Tag,
  Tagging,
  initContentStep,
  initFeatureOutcome,
  initReleaseHighlight,
  initTag,
  initTagging,
} from './relations.model.js'
import { Session, initSession } from './session.model.js'
import { Solution, initSolution } from './solution.model.js'
import { User, initUser } from './user.model.js'
import { Video, initVideo } from './video.model.js'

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
  initTag(sequelize)
  initTagging(sequelize)
  initContentStep(sequelize)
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

  Tag.hasMany(Tagging, { foreignKey: 'tagId' })
  Tagging.belongsTo(Tag, { foreignKey: 'tagId', as: 'tag' })
}

export {
  CatalogModule,
  Category,
  ContentStep,
  Feature,
  FeatureOutcome,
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
