import { z } from 'zod'

const pageSchema = z.object({
  id: z.number(),
  path: z.string(),
  parent_path: z.string().nullable(),
  template: z.string(),
  title: z.string(),
  h1: z.string(),
  crumb: z.string(),
  description: z.string(),
  intro: z.string().nullable(),
  blocks: z.record(z.string(), z.unknown()).nullable(),
  faq: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
  cover: z.string().nullable(),
  cover_alt: z.string().nullable().default(null),
  published: z.boolean(),
  indexable: z.boolean(),
  updated_at: z.string(),
})
const projectSchema = z.object({
  id: z.number(),
  slug: z.string(),
  kind: z.string(),
  title: z.string(),
  summary: z.string(),
  story: z.string().nullable(),
  category_paths: z.array(z.string()).nullable(),
  specs: z.record(z.string(), z.unknown()).nullable(),
  images: z.array(z.object({
    src: z.string(),
    alt: z.string(),
    caption: z.string().optional(),
  })).nullable(),
  price: z.number().nullable(),
  price_type: z.string(),
  price_date: z.string().nullable(),
  price_includes: z.string().nullable(),
  seo_title: z.string().nullable(),
  seo_description: z.string().nullable(),
  published: z.boolean(),
  show_on_home: z.boolean().default(false),
  indexable: z.boolean(),
  updated_at: z.string(),
})
const projectPageSchema = z.object({
  data: z.array(projectSchema),
  current_page: z.number(),
  last_page: z.number(),
  total: z.number(),
})
const furnitureModelSchema = z.object({
  id: z.number(),
  slug: z.string(),
  kind: z.string(),
  title: z.string(),
  summary: z.string(),
  category_paths: z.array(z.string()).nullable(),
  specs: z.record(z.string(), z.unknown()).nullable(),
  images: z.array(z.object({
    src: z.string(),
    alt: z.string(),
    caption: z.string().optional(),
  })).nullable(),
  price: z.number().nullable(),
  price_type: z.string(),
  price_includes: z.string().nullable(),
  seo_title: z.string().nullable(),
  seo_description: z.string().nullable(),
  published: z.boolean(),
  indexable: z.boolean(),
  updated_at: z.string(),
})
const articleSchema = z.object({
  id: z.number(),
  slug: z.string(),
  title: z.string(),
  summary: z.string(),
  body: z.string(),
  cover: z.string().nullable(),
  cover_alt: z.string().nullable().default(null),
  author: z.string().nullable(),
  seo_title: z.string().nullable(),
  seo_description: z.string().nullable(),
  related_paths: z.array(z.string()).nullable(),
  published_at: z.string().nullable(),
  updated_at: z.string(),
  indexable: z.boolean(),
})
const reviewSchema = z.object({
  id: z.number(),
  author: z.string(),
  city: z.string().nullable().optional().default(null),
  subject: z.string(),
  body: z.string(),
  project_id: z.number().nullable(),
  rating: z.number().int().min(1).max(5).optional().default(5),
  avatar: z.string().nullable().optional().default(null),
})
const honeypotSchema = z.object({
  enabled: z.boolean(),
  nameFieldName: z.string(),
  unrandomizedNameFieldName: z.string(),
  validFromFieldName: z.string(),
  encryptedValidFrom: z.string(),
  withCsp: z.boolean(),
})
const siteSchema = z.object({
  settings: z.record(z.string(), z.record(z.string(), z.unknown())),
  reviews: z.array(reviewSchema),
  faqs: z.array(z.object({
    page_path: z.string(),
    question: z.string(),
    answer: z.string(),
  })),
  honeypot: honeypotSchema,
})

export type Page = z.infer<typeof pageSchema>
export type Project = z.infer<typeof projectSchema>
export type ProjectPage = z.infer<typeof projectPageSchema>
export type FurnitureModel = z.infer<typeof furnitureModelSchema>
export type Article = z.infer<typeof articleSchema>
export type Review = z.infer<typeof reviewSchema>
export type HoneypotPayload = z.infer<typeof honeypotSchema>
export type Site = z.infer<typeof siteSchema>

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}
const base = import.meta.env.BACKEND_URL || 'http://127.0.0.1:8000'

async function get<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  let response: Response

  try {
    response = await fetch(new URL(`/api/v1/${path}`, base), {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    })
  }
  catch { throw new ApiError(503, 'Сервис временно недоступен') }
  if (response.status === 404)
    throw new ApiError(404, 'Страница не найдена')
  if (!response.ok)
    throw new ApiError(503, 'Сервис временно недоступен')
  const parsed = schema.safeParse(await response.json())

  if (!parsed.success)
    throw new ApiError(503, 'Некорректный ответ сервера')

  return parsed.data
}

export const api = {
  site: () => get('site', siteSchema),
  pages: () => get('pages', z.array(pageSchema)),
  page: (path: string) => get(`page?path=${encodeURIComponent(path)}`, pageSchema),
  projects: (path?: string) => get(`projects${path
    ? `?path=${encodeURIComponent(path)}`
    : ''}`, z.array(projectSchema)),
  homeProjects: () => get('projects?home=1', z.array(projectSchema)),
  projectsPage: (page: number, path?: string) => get(`projects-page?page=${page}${path
    ? `&path=${encodeURIComponent(path)}`
    : ''}`, projectPageSchema),
  project: (slug: string) => get(`projects/${encodeURIComponent(slug)}`, projectSchema),
  models: (path?: string) => get(`models${path
    ? `?path=${encodeURIComponent(path)}`
    : ''}`, z.array(furnitureModelSchema)),
  model: (slug: string) => get(`models/${encodeURIComponent(slug)}`, furnitureModelSchema),
  articles: () => get('articles', z.array(articleSchema)),
  article: (slug: string) => get(`articles/${encodeURIComponent(slug)}`, articleSchema),
  redirect: (path: string) => get(`redirect?path=${encodeURIComponent(path)}`, z.object({
    target_path: z.string(),
  })),
  sitemap: () => get('sitemap', z.array(z.object({
    path: z.string(),
    lastmod: z.string().nullable(),
  }))),
}
