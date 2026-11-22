export function srcsetFor(src: string): string | undefined {
  if (src.startsWith('/images/') && src.endsWith('.jpg'))
    return [480, 800, 1200].map(w => `${src.replace(/\.jpg$/, `-${w}.webp`)} ${w}w`).join(', ')
  if (src.includes('/media/')) {
    return [480, 800, 1200].map(w => `${src}${src.includes('?')
      ? '&'
      : '?'}w=${w} ${w}w`).join(', ')
  }

  return undefined
}
