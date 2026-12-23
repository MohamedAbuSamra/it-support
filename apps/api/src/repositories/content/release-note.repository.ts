import type { ReleaseNote, ReleaseNoteWrite } from '@it-support/shared'
import { toIsoDateTime } from '../../infrastructure/time/index.js'
import { ReleaseHighlight, ReleaseNote as ReleaseNoteModel } from '../../persistence/models/index.js'
import {
  deleteChildren,
  loadBlocks,
  loadHighlights,
  loadTags,
  replaceBlocks,
  replaceHighlights,
  replaceTags,
} from '../shared/content-children.js'
import { createSequelizeCrudRepository } from '../shared/crud.js'

async function toReleaseNotes(rows: ReleaseNoteModel[]): Promise<ReleaseNote[]> {
  const ids = rows.map((row) => row.id)
  const [tags, highlights, blocks] = await Promise.all([
    loadTags('release_note', ids),
    loadHighlights(ids),
    loadBlocks('release_note', ids),
  ])
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    solutionId: row.solutionId,
    title: row.title,
    summary: row.summary,
    highlights: highlights.get(row.id) ?? [],
    body: row.body,
    tags: tags.get(row.id) ?? [],
    blocks: blocks.get(row.id) ?? [],
    estimatedMinutes: row.estimatedMinutes,
    publishedAt: toIsoDateTime(row.publishedAt) ?? row.publishedAt.toISOString(),
    nextReleaseAt: toIsoDateTime(row.nextReleaseAt),
  }))
}

async function toReleaseNote(row: ReleaseNoteModel): Promise<ReleaseNote> {
  const [entity] = await toReleaseNotes([row])
  if (!entity) throw new Error('Failed to map release note')
  return entity
}

export function createReleaseNoteRepository() {
  return createSequelizeCrudRepository<ReleaseNoteModel, ReleaseNote, ReleaseNoteWrite>({
    model: ReleaseNoteModel,
    order: [['publishedAt', 'DESC']],
    searchFields: ['title', 'summary', 'body', 'slug'],
    whereFromQuery: (query) =>
      query.solutionId ? { solutionId: query.solutionId } : undefined,
    toEntity: toReleaseNote,
    toList: toReleaseNotes,
    toValues: (input) => ({
      slug: input.slug,
      solutionId: input.solutionId,
      title: input.title,
      summary: input.summary,
      body: input.body,
      estimatedMinutes: input.estimatedMinutes,
      publishedAt: new Date(input.publishedAt),
      nextReleaseAt: input.nextReleaseAt ? new Date(input.nextReleaseAt) : null,
    }),
    async afterWrite(id, input, transaction) {
      await replaceTags('release_note', id, input.tags, transaction)
      await replaceHighlights(id, input.highlights, transaction)
      if (input.blocks) await replaceBlocks('release_note', id, input.blocks, transaction)
    },
    async beforeRemove(id, transaction) {
      await ReleaseHighlight.destroy({ where: { releaseNoteId: id }, transaction })
      await deleteChildren('release_note', id, transaction)
    },
  })
}
