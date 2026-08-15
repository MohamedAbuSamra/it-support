import type { Transaction } from 'sequelize'
import type { EntityId, GuideStep } from '@aumet-help/shared'
import {
  ContentStep,
  FeatureOutcome,
  ReleaseHighlight,
  Tag,
  Tagging,
} from '../../persistence/models/index.js'

export type ParentType = 'feature' | 'guide' | 'video' | 'release_note'

export async function replaceTags(
  parentType: ParentType,
  parentId: EntityId,
  names: string[],
  transaction: Transaction,
): Promise<void> {
  await Tagging.destroy({ where: { parentType, parentId }, transaction })
  const uniqueNames = [...new Set(names.map((name) => name.trim()).filter(Boolean))]
  for (const name of uniqueNames) {
    const [tag] = await Tag.findOrCreate({
      where: { name },
      defaults: { name },
      transaction,
    })
    await Tagging.create({ tagId: tag.id, parentType, parentId }, { transaction })
  }
}

export async function loadTags(parentType: ParentType, parentIds: EntityId[]): Promise<Map<EntityId, string[]>> {
  const result = new Map<EntityId, string[]>()
  if (parentIds.length === 0) return result
  const rows = await Tagging.findAll({
    where: { parentType, parentId: parentIds },
    include: [{ model: Tag, as: 'tag', required: true }],
  })
  for (const row of rows) {
    if (!row.tag) continue
    const list = result.get(row.parentId) ?? []
    list.push(row.tag.name)
    result.set(row.parentId, list)
  }
  return result
}

export async function replaceSteps(
  parentType: ParentType,
  parentId: EntityId,
  steps: Array<Pick<GuideStep, 'title' | 'description'>>,
  transaction: Transaction,
): Promise<void> {
  await ContentStep.destroy({ where: { parentType, parentId }, transaction })
  await ContentStep.bulkCreate(
    steps.map((step, index) => ({
      parentType,
      parentId,
      title: step.title,
      description: step.description,
      sortOrder: index,
    })),
    { transaction },
  )
}

export async function loadSteps(
  parentType: ParentType,
  parentIds: EntityId[],
): Promise<Map<EntityId, GuideStep[]>> {
  const result = new Map<EntityId, GuideStep[]>()
  if (parentIds.length === 0) return result
  const rows = await ContentStep.findAll({
    where: { parentType, parentId: parentIds },
    order: [['sortOrder', 'ASC']],
  })
  for (const row of rows) {
    const list = result.get(row.parentId) ?? []
    list.push({ id: row.id, title: row.title, description: row.description })
    result.set(row.parentId, list)
  }
  return result
}

export async function replaceOutcomes(
  featureId: EntityId,
  outcomes: string[],
  transaction: Transaction,
): Promise<void> {
  await FeatureOutcome.destroy({ where: { featureId }, transaction })
  await FeatureOutcome.bulkCreate(
    outcomes.map((body, index) => ({
      featureId,
      body,
      sortOrder: index,
    })),
    { transaction },
  )
}

export async function loadOutcomes(featureIds: EntityId[]): Promise<Map<EntityId, string[]>> {
  const result = new Map<EntityId, string[]>()
  if (featureIds.length === 0) return result
  const rows = await FeatureOutcome.findAll({
    where: { featureId: featureIds },
    order: [['sortOrder', 'ASC']],
  })
  for (const row of rows) {
    const list = result.get(row.featureId) ?? []
    list.push(row.body)
    result.set(row.featureId, list)
  }
  return result
}

export async function replaceHighlights(
  releaseNoteId: EntityId,
  highlights: string[],
  transaction: Transaction,
): Promise<void> {
  await ReleaseHighlight.destroy({ where: { releaseNoteId }, transaction })
  await ReleaseHighlight.bulkCreate(
    highlights.map((body, index) => ({
      releaseNoteId,
      body,
      sortOrder: index,
    })),
    { transaction },
  )
}

export async function loadHighlights(releaseNoteIds: EntityId[]): Promise<Map<EntityId, string[]>> {
  const result = new Map<EntityId, string[]>()
  if (releaseNoteIds.length === 0) return result
  const rows = await ReleaseHighlight.findAll({
    where: { releaseNoteId: releaseNoteIds },
    order: [['sortOrder', 'ASC']],
  })
  for (const row of rows) {
    const list = result.get(row.releaseNoteId) ?? []
    list.push(row.body)
    result.set(row.releaseNoteId, list)
  }
  return result
}

export async function deleteChildren(
  parentType: ParentType,
  parentId: EntityId,
  transaction: Transaction,
): Promise<void> {
  await Tagging.destroy({ where: { parentType, parentId }, transaction })
  await ContentStep.destroy({ where: { parentType, parentId }, transaction })
}
