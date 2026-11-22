import type { APIRoute } from 'astro'

export const GET: APIRoute = () => {
  const origin = import.meta.env.PUBLIC_SITE_URL || 'http://127.0.0.1:4321'
  const live = import.meta.env.PUBLIC_INDEXABLE === 'true'
  const text = live
    ? `User-agent: *\nDisallow: /api/\nSitemap: ${new URL('/sitemap.xml', origin)}\n`
    : `User-agent: *\nDisallow: /\n`

  return new Response(text, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
