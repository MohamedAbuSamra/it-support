import {
  contentBlockKinds,
  defaultContentBlockMediaWidth,
  defaultPageSize,
  hasLocaleText,
  maxContentBlockMediaWidth,
  maxPageSize,
  minContentBlockMediaWidth,
} from '@aumet-help/shared'
import { z } from 'zod'

export const difficultySchema = z.enum(['beginner', 'intermediate', 'advanced'])

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)

export const idSchema = z.coerce.number().int().positive()

export const pageQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(maxPageSize).default(defaultPageSize),
  solutionId: idSchema.optional(),
})

export const guideStepSchema = z.object({
  id: idSchema.optional(),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(2000),
})

export const mediaUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => {
      if (value.startsWith('/v1/media/')) return true
      try {
        const url = new URL(value)
        return url.protocol === 'http:' || url.protocol === 'https:'
      } catch {
        return false
      }
    },
    { message: 'Must be an http(s) URL or /v1/media path' },
  )

export function localeTextMapSchema(max = 120) {
  return z
    .record(z.string().regex(/^[a-z]{2}(?:-[a-z]{2})?$/), z.string().trim().max(max))
    .default({})
}

export const solutionBody = z
  .object({
    name: z.string().trim().max(120).optional().default(''),
    names: localeTextMapSchema(120),
    slug: slugSchema,
    shortName: z.string().trim().min(1).max(40),
    tagline: z.string().trim().min(1).max(200),
    description: z.string().trim().min(1).max(2000),
    accent: z.string().trim().min(1).max(32),
    logoUrl: mediaUrlSchema,
    categoryId: idSchema,
  })
  .superRefine((value, ctx) => {
    const hasLocalized = hasLocaleText(value.names)
    if (!hasLocalized && !value.name.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['names'],
        message: 'Add the app name in at least one language',
      })
    }
  })

export const moduleBody = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(2000),
  icon: z.string().trim().min(1).max(40),
  color: z.string().trim().min(1).max(32),
  solutionId: idSchema,
  order: z.number().int().min(0),
})

export const categoryBody = z.object({
  name: z.string().trim().min(1).max(120),
  slug: slugSchema,
  description: z.string().trim().min(1).max(2000),
})

export const featureBody = z.object({
  slug: slugSchema,
  moduleId: idSchema,
  title: z.string().trim().min(1).max(120),
  shortDescription: z.string().trim().min(1).max(400),
  overview: z.string().trim().min(1).max(8000),
  outcomes: z.array(z.string().trim().min(1)).default([]),
  steps: z.array(guideStepSchema).default([]),
  tags: z.array(z.string().trim().min(1)).default([]),
  estimatedMinutes: z.number().int().min(0),
  difficulty: difficultySchema,
})

export const videoBody = z.object({
  slug: slugSchema,
  moduleId: idSchema,
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(2000),
  thumbnail: mediaUrlSchema,
  videoUrl: mediaUrlSchema,
  durationMinutes: z.number().int().min(0),
  difficulty: difficultySchema,
  tags: z.array(z.string().trim().min(1)).default([]),
})

export const emailBody = z.object({
  email: z.string().trim().email(),
})

export const loginBody = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(200),
})

export const registerBody = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email(),
  password: z.string().min(8).max(200),
})

export const contentBlockKindSchema = z.enum(contentBlockKinds)

export const contentBlockSchema = z
  .object({
    id: idSchema.optional(),
    kind: contentBlockKindSchema,
    titles: localeTextMapSchema(200),
    body: localeTextMapSchema(8000),
    mediaUrl: z.string().trim().max(500).optional().default(''),
    mediaWidth: z
      .number()
      .int()
      .min(minContentBlockMediaWidth)
      .max(maxContentBlockMediaWidth)
      .optional()
      .default(defaultContentBlockMediaWidth),
  })
  .superRefine((value, ctx) => {
    if (value.kind === 'text' && !hasLocaleText(value.body)) {
      ctx.addIssue({
        code: 'custom',
        path: ['body'],
        message: 'Add text for this block',
      })
    }
    if (value.kind === 'step' && !hasLocaleText(value.titles)) {
      ctx.addIssue({
        code: 'custom',
        path: ['titles'],
        message: 'Add a step title',
      })
    }
    if (value.kind === 'step' && !hasLocaleText(value.body)) {
      ctx.addIssue({
        code: 'custom',
        path: ['body'],
        message: 'Add a step description',
      })
    }
    if ((value.kind === 'image' || value.kind === 'video') && !value.mediaUrl.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['mediaUrl'],
        message: 'Add a file or URL for this block',
      })
    }
    if (value.mediaUrl && value.mediaUrl.trim()) {
      const parsed = mediaUrlSchema.safeParse(value.mediaUrl)
      if (!parsed.success) {
        ctx.addIssue({
          code: 'custom',
          path: ['mediaUrl'],
          message: 'Must be an http(s) URL or /v1/media path',
        })
      }
    }
  })

export const gettingStartedBody = z
  .object({
    name: z.string().trim().max(120).optional().default(''),
    names: localeTextMapSchema(120),
    slug: slugSchema,
    solutionId: idSchema,
    blocks: z.array(contentBlockSchema).default([]),
  })
  .superRefine((value, ctx) => {
    if (!hasLocaleText(value.names) && !value.name.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['names'],
        message: 'Add the title in at least one language',
      })
    }
  })

export const guideBody = z.object({
  slug: slugSchema,
  moduleId: idSchema,
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(2000),
  content: z.string().trim().min(1).max(20000),
  steps: z.array(guideStepSchema).default([]),
  tags: z.array(z.string().trim().min(1)).default([]),
  blocks: z.array(contentBlockSchema).optional(),
  estimatedMinutes: z.number().int().min(0),
  difficulty: difficultySchema,
})

export const releaseNoteBody = z.object({
  slug: slugSchema,
  solutionId: idSchema,
  title: z.string().trim().min(1).max(120),
  summary: z.string().trim().min(1).max(2000),
  highlights: z.array(z.string().trim().min(1)).default([]),
  body: z.string().trim().min(1).max(20000),
  tags: z.array(z.string().trim().min(1)).default([]),
  blocks: z.array(contentBlockSchema).optional(),
  estimatedMinutes: z.number().int().min(0),
  publishedAt: z.string().trim().min(1).max(40),
  nextReleaseAt: z
    .union([z.string().trim().max(40), z.null()])
    .optional()
    .transform((value) => (value ? value : null)),
})

export const searchQuery = z.object({
  q: z.string().default(''),
  type: z.enum(['all', 'guides', 'videos', 'features', 'releases']).default('all'),
})
