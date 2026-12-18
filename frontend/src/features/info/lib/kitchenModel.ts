export const K_DURATION = 57.9

export const K_VIEW = { w: 1320, h: 720 }

export const DOOR = {
  w: 150,
  h: 220,
  t: 8,
  x0: 198,
  x1: 348,
  z0: 46,
  z1: 286,
  yFront: 129,
}

export type KView = 'kitchen' | 'workshop' | 'cut' | 'edge' | 'drill' | 'install'

export interface KStation {
  id: string
  num: number
  title: string
  view: KView
  caption: string
  note: string
  frame: number
}

export const K_STATIONS: KStation[] = [
  {
    id: 'cut',
    num: 1,
    title: 'Раскрой',
    view: 'cut',
    caption: 'Вырезаем дверцу по размерам кухни',
    note: 'Лист ЛДСП режется по карте: сначала продольно отделяется полоса, затем поперечный рез отделяет заготовку дверцы.',
    frame: 0.86,
  },
  {
    id: 'edge',
    num: 2,
    title: 'Кромка',
    view: 'edge',
    caption: 'Закрываем открытый торец кромкой',
    note: 'Катушка разматывается, ролик прижимает ленту к торцу, затем фрезы снимают выступы, а круги полируют кромку.',
    frame: 0.43,
  },
  {
    id: 'drill',
    num: 3,
    title: 'Сверление',
    view: 'drill',
    caption: 'Готовим места для петель',
    note: 'Дверца лежит внутренней стороной вверх. Фреза делает два глухих углубления под чашки петель, лицевая сторона остаётся целой.',
    frame: 0.36,
  },
  {
    id: 'assemble',
    num: 4,
    title: 'Сборка и монтаж',
    view: 'install',
    caption: 'Ставим петли и навешиваем дверцу',
    note: 'Чашки петель встают в углубления, петли соединяются с планками на боковине корпуса, и дверца закрывается.',
    frame: 0.3,
  },
]

interface RouteSegment {
  from: number
  to: number
  view: KView
  kind?: 'intro' | 'transfer'
  fromStation?: number
  toStation?: number
}

export const ROUTE_SEGMENTS: RouteSegment[] = [
  { from: 0, to: 4.5, view: 'kitchen', kind: 'intro' },
  { from: 4.5, to: 7.9, view: 'workshop', kind: 'intro' },
  { from: 7.9, to: 16.3, view: 'cut' },
  { from: 16.3, to: 21.9, view: 'workshop', kind: 'transfer', fromStation: 0, toStation: 1 },
  { from: 21.9, to: 34.7, view: 'edge' },
  { from: 34.7, to: 38.1, view: 'workshop', kind: 'transfer', fromStation: 1, toStation: 2 },
  { from: 38.1, to: 45.5, view: 'drill' },
  { from: 45.5, to: 57.9, view: 'install' },
]

export const ROUTE_BOUNDARIES = ROUTE_SEGMENTS.slice(1).map(s => s.from)

export interface RouteInfo {
  view: KView
  local: number
  segIndex: number
  kind: 'intro' | 'run' | 'transfer'
  fromStation: number
  toStation: number
}

export function routeAt(t: number): RouteInfo {
  const clamped = Math.min(K_DURATION, Math.max(0, t))
  let segIndex = ROUTE_SEGMENTS.length - 1

  for (let i = 0; i < ROUTE_SEGMENTS.length; i++) {
    if (clamped < ROUTE_SEGMENTS[i]!.to) {
      segIndex = i
      break
    }
  }
  const seg = ROUTE_SEGMENTS[segIndex]!
  const span = seg.to - seg.from
  const local = span > 0 ? Math.min(1, Math.max(0, (clamped - seg.from) / span)) : 1

  return {
    view: seg.view,
    local,
    segIndex,
    kind: seg.kind ?? 'run',
    fromStation: seg.fromStation ?? 0,
    toStation: seg.toStation ?? 0,
  }
}

export function routeVeil(t: number): boolean {
  const w = 0.2

  return ROUTE_BOUNDARIES.some(b => Math.abs(t - b) < w)
}

export const REDUCED_FRAMES: { view: KView, local: number, kind: 'intro' | 'station' | 'final', station?: number }[] = [
  { view: 'kitchen', local: 1, kind: 'intro' },
  { view: 'workshop', local: 1, kind: 'station' },
  { view: 'cut', local: 0.86, kind: 'station', station: 0 },
  { view: 'edge', local: 0.43, kind: 'station', station: 1 },
  { view: 'drill', local: 0.36, kind: 'station', station: 2 },
  { view: 'install', local: 0.3, kind: 'station', station: 3 },
  { view: 'kitchen', local: 1, kind: 'final' },
]

export const DRILL_CUPS = {
  c1: { x: 474, y: 170 },
  c2: { x: 474, y: 350 },
  r: 13,
  depth: 10,
  doorX0: 260,
  doorX1: 500,
  doorY0: 74,
  doorY1: 442,
  top: 148,
}

export function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v))
}

export function ease(v: number): number {
  const x = clamp01(v)

  return x * x * (3 - 2 * x)
}

export function range(local: number, from: number, to: number): number {
  if (to <= from)
    return local >= to ? 1 : 0

  return clamp01((local - from) / (to - from))
}
