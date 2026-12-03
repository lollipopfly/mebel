interface SrcsetOptions {
  widths?: readonly number[]
  originalWidth?: number
}

const defaultWidths = [480, 800, 1200, 1600]

export function srcsetFor(src: string, options: SrcsetOptions = {}): string | undefined {
  const widths = options.widths ?? defaultWidths

  if (src.startsWith('/images/') && src.endsWith('.jpg')) {
    const candidates = widths.map(w => `${src.replace(/\.jpg$/, `-${w}.webp`)} ${w}w`)

    if (options.originalWidth)
      candidates.push(`${src} ${options.originalWidth}w`)

    return candidates.join(', ')
  }
  if (src.includes('/media/')) {
    return widths.map(w => `${src}${src.includes('?')
      ? '&'
      : '?'}w=${w} ${w}w`).join(', ')
  }

  return undefined
}
