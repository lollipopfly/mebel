import type { APIRoute } from 'astro'
import { api } from '../shared/api/content'

export const GET: APIRoute = async () => {
  const origin = import.meta.env.PUBLIC_SITE_URL || 'http://127.0.0.1:4321'
  const live = import.meta.env.PUBLIC_INDEXABLE === 'true'

  if (!live) {
    return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>', {
      headers: { 'Content-Type': 'application/xml; charset=utf-8' },
    })
  }
  try {
    const urls = [
      ...['/raboty/', '/blog/'].map(path => ({ path, lastmod: null })),
      ...await api.sitemap(),
    ]
    const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(({ path, lastmod }) => `<url><loc>${new URL(path, origin)}</loc>${lastmod
      ? `<lastmod>${lastmod}</lastmod>`
      : ''}</url>`).join('')}</urlset>`

    return new Response(xml, {
      headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=60' },
    })
  }
  catch { return new Response('Service unavailable', { status: 503 }) }
}
