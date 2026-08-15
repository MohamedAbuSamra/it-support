import type { ReleaseNote, ReleaseNoteWrite } from '@aumet-help/shared'
import { toIsoDate } from '../../infrastructure/time/index.js'
import { ReleaseNote as ReleaseNoteModel } from '../../persistence/models/index.js'
import { deleteChildren, loadHighlights, loadTags, replaceHighlights, replaceTags } from '../shared/content-children.js'
import { createSequelizeCrudRepository } from '../shared/crud.js'

async function toReleaseNotes(rows: ReleaseNoteModel[]): Promise<ReleaseNote[]> {
  const ids = rows.map((row) => row.id)
  const [tags, highlights] = await Promise.all([
    loadTags('release_note', ids),
    loadHighlights(ids),
  ])
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    solutionId: row.solutionId,
    version: row.version,
    title: row.title,
    summary: row.summary,
    highlights: highlights.get(row.id) ?? [],
    body: row.body,
    tags: tags.get(row.id) ?? [],
    estimatedMinutes: row.estimatedMinutes,
    publishedAt: toIsoDate(row.publishedAt),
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
    searchFields: ['title', 'summary', 'body', 'version', 'slug'],
    toEntity: toReleaseNote,
    toList: toReleaseNotes,
    toValues: (input) => ({
      slug: input.slug,
      solutionId: input.solutionId,
      version: input.version,
      title: input.title,
      summary: input.summary,
      body: input.body,
      estimatedMinutes: input.estimatedMinutes,
      publishedAt: new Date(input.publishedAt),
    }),
    async afterWrite(id, input, transaction) {
      await replaceTags('release_note', id, input.tags, transaction)
      await replaceHighlights(id, input.highlights, transaction)
    },
    async beforeRemove(id, transaction) {
      await deleteChildren('release_note', id, transaction)
    },
  })
}
