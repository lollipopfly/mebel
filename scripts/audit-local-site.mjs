const origin = process.env.MEBEL_FRONTEND_URL || 'http://127.0.0.1:4321';
const root = new URL(origin);
const canonicalRoot = new URL(process.env.MEBEL_CANONICAL_URL || origin);
const backend = process.env.MEBEL_BACKEND_URL || 'http://127.0.0.1:8000';
const errors = [];
const checked = new Set();
const content = await Promise.all(['pages', 'projects', 'models', 'articles'].map(async type => {
  const response = await fetch(new URL(`/api/v1/${type}`, backend));
  if (!response.ok) throw new Error(`${type} returned ${response.status}`);
  return response.json();
}));
const [pages, projects, models, articles] = content;
const paths = [...new Set([
  '/', '/raboty/', '/blog/',
  ...pages.map(item => item.path),
  ...projects.map(item => `/raboty/${item.slug}/`),
  ...models.map(item => `/modeli/${item.slug}/`),
  ...articles.map(item => `/blog/${item.slug}/`),
])];
const links = new Set();

for (const path of paths) {
  const response = await fetch(new URL(path, root));
  checked.add(path);
  if (response.status !== 200) { errors.push(`${path}: HTTP ${response.status}`); continue; }
  const html = await response.text();
  if (!/<h1\b/i.test(html)) errors.push(`${path}: missing H1`);
  if (!/<title>[^<]+<\/title>/i.test(html)) errors.push(`${path}: missing title`);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
  if (canonical !== new URL(path, canonicalRoot).toString()) errors.push(`${path}: canonical ${canonical || 'missing'}`);
  for (const match of html.matchAll(/\bhref="([^"]+)"/g)) {
    const url = new URL(match[1].replaceAll('&amp;', '&'), root);
    if (url.origin === root.origin && !url.pathname.startsWith('/_astro/') && !url.pathname.startsWith('/images/')) links.add(url.pathname);
  }
}
for (const path of links) {
  if (checked.has(path)) continue;
  const response = await fetch(new URL(path, root), { redirect: 'manual' });
  if (![200, 301, 302].includes(response.status)) errors.push(`linked ${path}: HTTP ${response.status}`);
}
const missing = await fetch(new URL('/unknown-local-audit/', root), { redirect: 'manual' });
if (missing.status !== 404) errors.push(`unknown URL: HTTP ${missing.status}`);
for (const [prefix, entries] of [['raboty', projects], ['modeli', models], ['blog', articles]]) {
  if (!entries.length) continue;
  const detailPath = `/${prefix}/${entries[0].slug}/`;
  const extra = await fetch(new URL(`${detailPath}extra/`, root), { redirect: 'manual' });
  if (extra.status !== 404) errors.push(`extra detail segment ${detailPath}: HTTP ${extra.status}`);
  const noSlash = await fetch(new URL(detailPath.slice(0, -1), root), { redirect: 'manual' });
  if (noSlash.status !== 301 || noSlash.headers.get('location') !== detailPath)
    errors.push(`detail slash redirect ${detailPath} failed`);
}
const slash = await fetch(new URL('/kuhni', root), { redirect: 'manual' });
if (slash.status !== 301 || slash.headers.get('location') !== '/kuhni/') errors.push('slash redirect failed');
const robots = await fetch(new URL('/robots.txt', root));
if (!robots.ok || !(await robots.text()).includes('Disallow: /')) errors.push('local robots must disallow indexing');
console.log(`${paths.length} content URLs, ${links.size} distinct internal links, ${errors.length} errors`);
for (const error of errors) console.error(error);
if (errors.length) process.exitCode = 1;
