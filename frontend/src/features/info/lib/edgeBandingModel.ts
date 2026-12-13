export const DURATION = 15

export const VIEW = { w: 1320, h: 680 }

export const STATION = {
  cutX: 300,
  glueX: 444,
  pressX: 544,
  endTrimX: 624,
  trimX: 660,
  scrapeX: 724,
  polishX: 762,
  polish2X: 796,
  bodyX1: 990,
}

export const PANEL = {
  len: 240,
  x0: 40,
  travel: 860,
  yBack: -64,
  yEdge: 60,
  zBottom: 112,
  zTop: 126,
}

export const TAPE = {
  y: 62,
  zLow: 104,
  zHigh: 134,
  tail: 16,
}

export interface Stage {
  id: string
  title: string
  p: number
  anchor: [number, number, number]
  zoom: number
  caption: string
}

export const STAGES: Stage[] = [
  {
    id: 'feed',
    title: 'Подача',
    p: 0.03,
    anchor: [176, 42, 148],
    zoom: 2.1,
    caption: 'Панель легла на транспортёр: прижимные ролики касаются её сверху и ведут кромкой вперёд.',
  },
  {
    id: 'mill',
    title: 'Подготовка торца',
    p: 0.062,
    anchor: [300, 78, 128],
    zoom: 3,
    caption: 'Фреза снимает тонкий слой. Позади неё торец ровный, впереди ещё заметна неровная граница плиты.',
  },
  {
    id: 'glue',
    title: 'Приклеивание',
    p: 0.46,
    anchor: [498, 78, 152],
    zoom: 2.55,
    caption: 'Катушка разматывается, тонкая линия клея ложится на торец, а первый ролик прижимает к нему ленту.',
  },
  {
    id: 'trim',
    title: 'Подрезка',
    p: 0.679,
    anchor: [624, 80, 140],
    zoom: 2.9,
    caption: 'Головка делает короткий ход и отделяет обрезок. Следом фрезы снимают выступ ленты сверху и снизу.',
  },
  {
    id: 'finish',
    title: 'Финиш',
    p: 0.76,
    anchor: [770, 76, 122],
    zoom: 2.8,
    caption: 'Круги снимают остатки клея и полируют кромку: переход от поверхности плиты к торцу становится ровным.',
  },
]

export interface Offcut {
  cx: number
  cy: number
  cz: number
  rot: number
  fall: number
}

export interface SceneState {
  p: number
  xL: number
  xR: number
  milledFrom: number
  milledTo: number
  rawFrom: number
  rawTo: number
  gluedFrom: number
  gluedTo: number
  beadFrom: number
  beadTo: number
  filmFrom: number
  filmTo: number
  tailFrom: number
  tailTo: number
  offcut: Offcut | null
  cutActive: boolean
  glueActive: boolean
  pressActive: boolean
  endTrimActive: boolean
  topTrimActive: boolean
  polishActive: boolean
  headIn: number
  coilAngle: number
  feedAngle: number
  pressAngle: number
  cutAngle: number
  guideAngle: number
  trimAngle: number
  polishAngle: number
  tapeDrawn: number
  activeStage: number
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export function stageIndexAt(p: number): number {
  if (p < 0.05)
    return 0
  if (p < 0.3)
    return 1
  if (p < 0.67)
    return 2
  if (p < 0.78)
    return 3

  return 4
}

export function stateAt(progress: number): SceneState {
  const p = clamp(progress, 0, 1)
  const { x0, travel, len } = PANEL
  const xL = x0 + travel * p
  const xR = xL + len

  const milledFrom = xL
  const milledTo = Math.min(xR, STATION.cutX)
  const rawFrom = Math.max(xL, STATION.cutX)
  const rawTo = xR

  const hasGlue = xR > STATION.pressX
  const gluedFrom = hasGlue ? Math.max(xL, STATION.pressX) : 0
  const gluedTo = hasGlue ? xR : 0

  const hasBead = xR > STATION.glueX && xL < STATION.pressX
  const beadFrom = hasBead ? Math.max(xL, STATION.glueX) : 0
  const beadTo = hasBead ? Math.min(xR, STATION.pressX) : 0

  const filmFromRaw = hasGlue ? Math.max(xL, STATION.pressX) : 0
  const filmTo = hasGlue ? Math.min(xR, STATION.scrapeX) : 0
  const filmFrom = filmTo > filmFromRaw ? filmFromRaw : 0
  const filmToOut = filmTo > filmFromRaw ? filmTo : 0

  const hasTail = xL >= STATION.pressX && xL < STATION.endTrimX
  const tailFrom = hasTail ? xL - TAPE.tail : 0
  const tailTo = hasTail ? xL : 0

  let offcut: Offcut | null = null
  const pTrim = (STATION.endTrimX - x0) / travel
  const offSpan = 0.038
  const pOff = p - pTrim

  if (pOff > 0 && pOff < offSpan) {
    const fall = pOff / offSpan

    offcut = {
      cx: STATION.endTrimX - TAPE.tail / 2 + 10 * fall,
      cy: 68 + 10 * fall,
      cz: 119 - 150 * fall * fall,
      rot: 26 * fall,
      fall,
    }
  }

  const trig = clamp((xL - (STATION.endTrimX - 12)) / 24, 0, 1)
  const headIn = Math.sin(Math.PI * trig)

  const cutActive = xR > STATION.cutX - 8 && xL < STATION.cutX + 8
  const glueActive = xR > STATION.glueX - 6 && xL < STATION.glueX + 12
  const pressActive = xR > STATION.pressX - 6 && xL < STATION.pressX + 12
  const endTrimActive = headIn > 0.02
  const topTrimActive = xR > STATION.trimX && xL < STATION.trimX + 12
  const polishActive = xR > STATION.polishX - 10 && xL < STATION.polish2X + 10

  const moved = xL - x0
  const tapeDrawn = Math.max(0, xR - STATION.pressX)

  return {
    p,
    xL,
    xR,
    milledFrom,
    milledTo,
    rawFrom,
    rawTo,
    gluedFrom,
    gluedTo,
    beadFrom,
    beadTo,
    filmFrom,
    filmTo: filmToOut,
    tailFrom,
    tailTo,
    offcut,
    cutActive,
    glueActive,
    pressActive,
    endTrimActive,
    topTrimActive,
    polishActive,
    headIn,
    coilAngle: (tapeDrawn / 46) * 1.9,
    feedAngle: moved / 22,
    pressAngle: moved / 24,
    cutAngle: moved / 17,
    guideAngle: tapeDrawn / 9,
    trimAngle: moved / 13,
    polishAngle: moved / 18,
    tapeDrawn,
    activeStage: stageIndexAt(p),
  }
}
