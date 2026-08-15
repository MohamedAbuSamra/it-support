import type { Video, VideoWrite } from '@aumet-help/shared'
import { invalidBody } from '../../infrastructure/http/index.js'
import { toIsoDate } from '../../infrastructure/time/index.js'
import { CatalogModule, Video as VideoModel } from '../../persistence/models/index.js'
import { deleteChildren, loadTags, replaceTags } from '../shared/content-children.js'
import { createSequelizeCrudRepository } from '../shared/crud.js'

async function toVideos(rows: VideoModel[]): Promise<Video[]> {
  const tags = await loadTags('video', rows.map((row) => row.id))
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    moduleId: row.moduleId,
    solutionId: row.solutionId,
    title: row.title,
    description: row.description,
    thumbnail: row.thumbnail,
    videoUrl: row.videoUrl,
    durationMinutes: row.durationMinutes,
    difficulty: row.difficulty as Video['difficulty'],
    tags: tags.get(row.id) ?? [],
    updatedAt: toIsoDate(row.updatedAt),
  }))
}

async function toVideo(row: VideoModel): Promise<Video> {
  const [entity] = await toVideos([row])
  if (!entity) throw new Error('Failed to map video')
  return entity
}

export function createVideoRepository() {
  return createSequelizeCrudRepository<VideoModel, Video, VideoWrite>({
    model: VideoModel,
    order: [['title', 'ASC']],
    searchFields: ['title', 'description', 'slug'],
    toEntity: toVideo,
    toList: toVideos,
    toValues: (input) => ({
      slug: input.slug,
      moduleId: input.moduleId,
      title: input.title,
      description: input.description,
      thumbnail: input.thumbnail,
      videoUrl: input.videoUrl,
      durationMinutes: input.durationMinutes,
      difficulty: input.difficulty,
    }),
    async beforeWrite(input, transaction) {
      const catalogModule = await CatalogModule.findByPk(input.moduleId, { transaction })
      if (!catalogModule) invalidBody('Module not found')
      return { solutionId: catalogModule.solutionId }
    },
    async afterWrite(id, input, transaction) {
      await replaceTags('video', id, input.tags, transaction)
    },
    async beforeRemove(id, transaction) {
      await deleteChildren('video', id, transaction)
    },
  })
}
