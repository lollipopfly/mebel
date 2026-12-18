import type { SceneState } from './edgeBandingModel'
import { PANEL, STAGES, STATION, TAPE, VIEW } from './edgeBandingModel'

type P2 = [number, number]
type AttrVal = string | number | undefined

const DEG = Math.PI / 180
const YAW = 22 * DEG
const ELEV = 20 * DEG
const CY = Math.cos(YAW)
const SY = Math.sin(YAW)
const SE = Math.sin(ELEV)
const CE = Math.cos(ELEV)
const OX = 150
const OY = 400

const VIEWER: [number, number, number] = [SY * CE, CY * CE, SE]

const C = {
  paper: '#fbf8f2',
  graphiteTop: '#514e48',
  graphiteFront: '#393731',
  graphiteSide: '#2a2925',
  graphiteDeep: '#22211d',
  graphiteInk: '#181714',
  metalTop: '#d8d5ce',
  metalFront: '#c0bdb5',
  metalSide: '#a3a099',
  metalLine: '#5d5a54',
  chrome: '#ece9e2',
  woodTop: '#dcb78b',
  woodTopDark: '#cfa678',
  woodEdge: '#8a6a4a',
  woodGrain: '#b88e62',
  core: '#cca67a',
  coreRaw: '#b38c60',
  coreDark: '#b08a5e',
  speckDark: '#8f6c46',
  speckLight: '#e6c8a1',
  laminate: '#7d6045',
  accent: '#f26a1b',
  accentLight: '#ff9a55',
  accentHi: '#ffc08a',
  accentDark: '#b94c09',
  accentDeep: '#8a3906',
  glue: '#e8c069',
  glueHi: '#f7e3aa',
  rubber: '#2e2c28',
  rubberDark: '#1f1e1b',
  shadow: '#2a2118',
}

const r1 = (n: number) => Math.round(n * 10) / 10

export function proj(x: number, y: number, z: number): P2 {
  return [
    r1(OX + x * CY - y * SY),
    r1(OY + (x * SY + y * CY) * SE - z * CE),
  ]
}

const w = proj

function attrs(a: Record<string, AttrVal>): string {
  let out = ''

  for (const [key, value] of Object.entries(a)) {
    if (value !== undefined && value !== '')
      out += ` ${key}="${value}"`
  }

  return out
}

function poly(pts: P2[], a: Record<string, AttrVal>): string {
  return `<polygon points="${pts.map(p => `${p[0]},${p[1]}`).join(' ')}"${attrs(a)}/>`
}

function line(p1: P2, p2: P2, a: Record<string, AttrVal>): string {
  return `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}"${attrs(a)}/>`
}

function pline(pts: P2[], a: Record<string, AttrVal>): string {
  return `<polyline points="${pts.map(p => `${p[0]},${p[1]}`).join(' ')}"${attrs({ fill: 'none', ...a })}/>`
}

function circleY(cx: number, y: number, cz: number, rad: number, n = 36): P2[] {
  const pts: P2[] = []

  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2

    pts.push(w(cx + rad * Math.cos(t), y, cz + rad * Math.sin(t)))
  }

  return pts
}

function circleZ(cx: number, cy: number, z: number, rad: number, n = 40): P2[] {
  const pts: P2[] = []

  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2

    pts.push(w(cx + rad * Math.cos(t), cy + rad * Math.sin(t), z))
  }

  return pts
}

function hull(points: P2[]): P2[] {
  const pts = [...points].sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]))
  const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lower: P2[] = []

  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, p) <= 0)
      lower.pop()
    lower.push(p)
  }
  const upper: P2[] = []

  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i]!

    while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, p) <= 0)
      upper.pop()
    upper.push(p)
  }
  lower.pop()
  upper.pop()

  return [...lower, ...upper]
}

function box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, s: { top?: string, front?: string, side?: string, line?: string, lw?: number } = {}): string {
  const top = s.top ?? C.metalTop
  const front = s.front ?? C.metalFront
  const side = s.side ?? C.metalSide
  const line = s.line ?? C.metalLine
  const lw = s.lw ?? 1
  const stroke = { 'stroke': line, 'stroke-width': lw, 'stroke-linejoin': 'round' }

  return poly([w(x1, y0, z0), w(x1, y1, z0), w(x1, y1, z1), w(x1, y0, z1)], { fill: side, ...stroke })
    + poly([w(x0, y1, z0), w(x1, y1, z0), w(x1, y1, z1), w(x0, y1, z1)], { fill: front, ...stroke })
    + poly([w(x0, y1, z1), w(x1, y1, z1), w(x1, y0, z1), w(x0, y0, z1)], { fill: top, ...stroke })
}

function faceRectY(x0: number, x1: number, z0: number, z1: number, y: number, fill: string, stroke?: string, lw = 1, opacity?: number): string {
  return poly([w(x0, y, z0), w(x1, y, z0), w(x1, y, z1), w(x0, y, z1)], { fill, stroke, 'stroke-width': stroke ? lw : undefined, 'opacity': opacity !== undefined ? opacity : undefined })
}

function dots(pts: P2[], rad: number, fill: string, opacity = 1): string {
  return pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${rad}" fill="${fill}" opacity="${opacity}"/>`).join('')
}

function faceDotY(x: number, y: number, z: number, rad: number, fill: string, opacity = 1): string {
  return dots([w(x, y, z)], rad, fill, opacity)
}

function rotY(cx: number, cz: number, rad: number, a: number, y: number): P2 {
  return w(cx + rad * Math.cos(a), y, cz + rad * Math.sin(a))
}

function rotZ(cx: number, cy: number, rad: number, a: number, z: number): P2 {
  return w(cx + rad * Math.cos(a), cy + rad * Math.sin(a), z)
}

function visibleNormal(ax: number, ay: number): boolean {
  return ax * VIEWER[0] + ay * VIEWER[1] > 0.06
}

function frac(v: number): number {
  return v - Math.floor(v)
}

function mulberry(seed: number): number {
  const t = Math.sin(seed * 127.1 + 311.7) * 43758.5453

  return t - Math.floor(t)
}

export interface Hotspot {
  id: string
  num: number
  title: string
  x: number
  y: number
}

export function hotspots(): Hotspot[] {
  return STAGES.map((s, i) => {
    const p = proj(s.anchor[0], s.anchor[1], s.anchor[2])

    return { id: s.id, num: i + 1, title: s.title, x: p[0], y: p[1] }
  })
}

export function overviewCamera(): { fx: number, fy: number, zoom: number } {
  return { fx: VIEW.w / 2, fy: VIEW.h / 2, zoom: 1 }
}

export function stageCamera(stageIndex: number): { fx: number, fy: number, zoom: number } {
  const stage = STAGES[stageIndex] ?? STAGES[0]!
  const p = proj(stage.anchor[0], stage.anchor[1], stage.anchor[2])

  return { fx: p[0], fy: p[1], zoom: stage.zoom }
}

export function cameraTransform(cam: { fx: number, fy: number, zoom: number }): string {
  const tx = VIEW.w / 2 - cam.fx * cam.zoom
  const ty = VIEW.h / 2 - cam.fy * cam.zoom

  return `translate(${r1(tx)} ${r1(ty)}) scale(${Math.round(cam.zoom * 1000) / 1000})`
}

function halo(): string {
  const c = proj(500, 24, 0)

  return `<ellipse cx="${c[0]}" cy="${c[1] + 8}" rx="610" ry="56" fill="url(#eb-halo)"/>`
}

function feet(out: string[]): void {
  const cols = [72, 500, 928]
  const rows = [-56, 100]
  const items: { x: number, y: number }[] = []

  for (const y of rows) {
    for (const x of cols)
      items.push({ x, y })
  }
  items.sort((a, b) => (a.x + a.y * 0.9) - (b.x + b.y * 0.9))
  for (const { x, y } of items) {
    out.push(box(x - 20, x + 20, y - 14, y + 14, 0, 22, { top: C.graphiteTop, front: C.graphiteFront, side: C.graphiteSide, line: C.graphiteInk }))
    out.push(faceDotY(x - 10, y + 14.3, 11, 1.5, C.metalSide))
    out.push(faceDotY(x + 10, y + 14.3, 11, 1.5, C.metalSide))
  }
}

function plinth(out: string[]): void {
  out.push(box(-10, 1014, -86, 132, 22, 58, { top: C.graphiteTop, front: 'url(#eb-graph-v)', side: C.graphiteSide, line: C.graphiteInk }))
  out.push(line(w(-10, 132.4, 54), w(1014, 132.4, 54), { 'stroke': '#5e5a52', 'stroke-width': 1.2 }))
  for (let x = 40; x <= 980; x += 118)
    out.push(faceDotY(x, 132.5, 38, 2.1, C.metalLine), faceDotY(x, 132.5, 38, 0.9, C.metalTop))
  const plateY = 132.6

  out.push(faceRectY(64, 208, 28, 50, plateY, C.metalFront, C.metalLine, 1))
  out.push(faceRectY(68, 204, 31, 47, plateY, '#fff', C.metalLine, 0.6, 0.06))
  out.push(line(w(80, plateY, 43), w(188, plateY, 43), { 'stroke': '#6f6b63', 'stroke-width': 2 }))
  out.push(line(w(80, plateY, 38), w(170, plateY, 38), { 'stroke': '#8e8a82', 'stroke-width': 1.4 }))
  out.push(line(w(80, plateY, 34), w(140, plateY, 34), { 'stroke': '#8e8a82', 'stroke-width': 1.4 }))
  out.push(faceDotY(72, plateY, 39, 1.2, C.metalLine), faceDotY(200, plateY, 39, 1.2, C.metalLine))
}

function backWall(out: string[]): void {
  out.push(box(36, 954, -80, -62, 58, 292, { top: C.graphiteTop, front: C.graphiteDeep, side: C.graphiteSide, line: C.graphiteInk }))
  for (let z = 96; z <= 262; z += 42)
    out.push(line(w(52, -61.6, z), w(938, -61.6, z), { 'stroke': '#2f2e29', 'stroke-width': 1.4 }))
  for (let x = 120; x <= 900; x += 130)
    out.push(line(w(x, -61.6, 70), w(x, -61.6, 282), { 'stroke': '#292824', 'stroke-width': 1.2 }))
}

function bed(out: string[]): void {
  out.push(box(36, 990, -74, 66, 58, 112, { top: C.metalFront, front: 'url(#eb-graph-v)', side: C.graphiteSide, line: C.graphiteInk }))
  out.push(line(w(36, 66.2, 110.4), w(990, 66.2, 110.4), { 'stroke': '#66625a', 'stroke-width': 1.4 }))
  out.push(box(36, 982, -64, 60, 109, 112, { top: C.rubber, front: C.rubberDark, side: C.rubberDark, line: C.graphiteInk }))
  out.push(box(36, 982, -70, -63, 112, 124, { top: C.metalTop, front: C.metalSide, side: C.metalSide, line: C.metalLine, lw: 0.8 }))
  for (let x = 110; x <= 900; x += 130)
    out.push(faceDotY(x, 66.4, 100, 1.8, C.metalSide))
  for (const [hx0, hx1] of [[372, 520], [676, 824]] as [number, number][]) {
    out.push(faceRectY(hx0, hx1, 68, 100, 66.35, '#33312c', '#4f4c45', 1.1))
    out.push(faceRectY(hx0 + 5, hx1 - 5, 73, 95, 66.45, 'none', '#484540', 0.9))
    out.push(faceDotY(hx0 + 10, 66.6, 77, 1.4, C.metalSide), faceDotY(hx1 - 10, 66.6, 77, 1.4, C.metalSide))
    out.push(line(w(hx0 + 16, 66.6, 89), w(hx0 + 70, 66.6, 89), { 'stroke': '#5b574f', 'stroke-width': 1.4 }))
    out.push(line(w(hx0 + 16, 66.6, 84), w(hx0 + 48, 66.6, 84), { 'stroke': '#4a4741', 'stroke-width': 1.4 }))
  }
  out.push(line(w(380, 66.5, 64), w(940, 66.5, 64), { 'stroke': '#4c4943', 'stroke-width': 1.6 }))
  const strip = 838

  out.push(faceRectY(strip, 966, 78, 92, 66.4, C.metalTop, C.metalLine, 0.9))
  for (let x = strip + 8; x <= 958; x += 6) {
    const major = ((x - strip - 8) % 30) === 0

    out.push(line(w(x, 66.6, 79), w(x, 66.6, major ? 91 : 86), { 'stroke': major ? C.metalLine : C.metalSide, 'stroke-width': major ? 1.4 : 1 }))
  }
}

function posts(out: string[]): void {
  out.push(box(0, 36, -80, 130, 58, 292, { top: C.graphiteTop, front: 'url(#eb-graph-v)', side: C.graphiteSide, line: C.graphiteInk }))
  out.push(faceRectY(8, 28, 70, 278, 130.5, 'none', '#4d4a43', 1.2))
  out.push(faceDotY(18, 130.7, 84, 2, C.metalSide), faceDotY(18, 130.7, 264, 2, C.metalSide))
  out.push(box(954, 990, -80, 130, 58, 112, { top: C.graphiteTop, front: 'url(#eb-graph-v)', side: C.graphiteSide, line: C.graphiteInk }))
  out.push(box(954, 990, -80, 130, 134, 292, { top: C.graphiteTop, front: 'url(#eb-graph-v)', side: C.graphiteSide, line: C.graphiteInk }))
  out.push(line(w(954, 130.4, 112), w(990, 130.4, 112), { 'stroke': '#6a655c', 'stroke-width': 1.8 }))
  out.push(line(w(954, 130.4, 134), w(990, 130.4, 134), { 'stroke': '#6a655c', 'stroke-width': 1.8 }))
  out.push(box(954, 990, -8, 8, 126, 132, { top: C.metalFront, front: C.metalSide, side: C.metalSide, line: C.metalLine, lw: 0.7 }))
}

function outfeed(out: string[]): void {
  out.push(box(1004, 1018, -72, -56, 0, 78, { top: C.graphiteTop, front: C.graphiteFront, side: C.graphiteSide, line: C.graphiteInk }))
  out.push(box(1096, 1110, -72, -56, 0, 78, { top: C.graphiteTop, front: C.graphiteFront, side: C.graphiteSide, line: C.graphiteInk }))
  out.push(box(1138, 1152, -72, -56, 0, 78, { top: C.graphiteTop, front: C.graphiteFront, side: C.graphiteSide, line: C.graphiteInk }))
  out.push(box(1004, 1018, 42, 58, 0, 78, { top: C.graphiteTop, front: C.graphiteFront, side: C.graphiteSide, line: C.graphiteInk }))
  out.push(box(1096, 1110, 42, 58, 0, 78, { top: C.graphiteTop, front: C.graphiteFront, side: C.graphiteSide, line: C.graphiteInk }))
  out.push(box(1138, 1152, 42, 58, 0, 78, { top: C.graphiteTop, front: C.graphiteFront, side: C.graphiteSide, line: C.graphiteInk }))
  out.push(box(990, 1166, -74, 66, 78, 96, { top: C.metalTop, front: 'url(#eb-metal-v)', side: C.metalSide, line: C.metalLine }))
  out.push(line(w(990, 66.2, 94.6), w(1166, 66.2, 94.6), { 'stroke': C.metalLine, 'stroke-width': 1 }))
  for (const x of [1016, 1054, 1092, 1130]) {
    out.push(cylY(x, -64, 58, 101, 11, { body: 'url(#eb-drum)', cap: C.metalTop, line: C.metalLine, n: 28, lw: 0.9 }))
    out.push(dots(circleY(x, 58.4, 101, 5.2, 16), 0.9, C.metalLine))
    out.push(dots([w(x, 58.6, 101)], 1.6, C.metalLine))
  }
}

interface CylOpts { body?: string, cap?: string, line?: string, lw?: number, n?: number }

function cylZ(cx: number, cy: number, z0: number, z1: number, rad: number, o: CylOpts = {}): string {
  const n = o.n ?? 36
  const body = hull([...circleZ(cx, cy, z0, rad, n), ...circleZ(cx, cy, z1, rad, n)])
  const cap = circleZ(cx, cy, z1, rad, n)
  const stroke = { 'stroke': o.line ?? C.metalLine, 'stroke-width': o.lw ?? 1, 'stroke-linejoin': 'round' }

  return poly(body, { fill: o.body ?? 'url(#eb-drum)', ...stroke }) + poly(cap, { fill: o.cap ?? C.metalTop, ...stroke })
}

function cylY(cx: number, y0: number, y1: number, cz: number, rad: number, o: CylOpts = {}): string {
  const n = o.n ?? 36
  const body = hull([...circleY(cx, y0, cz, rad, n), ...circleY(cx, y1, cz, rad, n)])
  const cap = circleY(cx, y1, cz, rad, n)
  const stroke = { 'stroke': o.line ?? C.metalLine, 'stroke-width': o.lw ?? 1, 'stroke-linejoin': 'round' }

  return poly(body, { fill: o.body ?? 'url(#eb-drum)', ...stroke }) + poly(cap, { fill: o.cap ?? C.metalTop, ...stroke })
}

function mountRail(out: string[]): void {
  out.push(box(36, 954, 68, 100, 274, 292, { top: C.graphiteTop, front: C.graphiteFront, side: C.graphiteSide, line: C.graphiteInk }))
  for (let x = 58; x <= 930; x += 62)
    out.push(faceDotY(x, 100.3, 283, 1.9, C.metalSide), faceDotY(x, 100.3, 283, 0.8, C.metalLine))
}

function stationMounts(out: string[]): void {
  for (const x of [100, 180, 260]) {
    out.push(box(x - 5, x + 5, 28, 44, 168, 274, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
    out.push(box(x - 10, x + 10, 26, 48, 138, 168, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
    out.push(faceDotY(x - 4, 48.3, 158, 1.3, C.metalLine), faceDotY(x + 4, 48.3, 158, 1.3, C.metalLine))
  }
  out.push(box(408, 420, 86, 102, 126, 274, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
  out.push(box(458, 482, 96, 118, 274, 292, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
  out.push(box(539, 549, 98, 112, 180, 274, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
  out.push(box(653, 667, 84, 100, 176, 274, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
  out.push(box(720, 730, 84, 100, 136, 274, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
  for (const x of [762, 796])
    out.push(box(x - 6, x + 6, 96, 112, 160, 274, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
  out.push(box(596, 654, 108, 122, 198, 212, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
  out.push(box(592, 600, 106, 124, 194, 216, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
  out.push(box(650, 658, 106, 124, 194, 216, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
  out.push(box(610, 622, 106, 122, 212, 274, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
  out.push(box(632, 644, 106, 122, 212, 274, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
}

export function sceneBack(): string {
  const out: string[] = [halo()]

  feet(out)
  backWall(out)
  plinth(out)
  bed(out)
  mountRail(out)
  stationMounts(out)
  posts(out)
  outfeed(out)

  return out.join('')
}

export function sceneFront(running: boolean): string {
  const out: string[] = []

  out.push(box(0, 990, -80, 130, 292, 336, { top: C.graphiteTop, front: 'url(#eb-graph-v)', side: C.graphiteSide, line: C.graphiteInk }))
  out.push(pline([w(12, -68, 336.4), w(978, -68, 336.4), w(978, 118, 336.4), w(12, 118, 336.4), w(12, -68, 336.4)], { 'stroke': '#6a665e', 'stroke-width': 1.2 }))
  for (const y of [-44, -14, 16])
    out.push(line(w(724, y, 336.5), w(930, y, 336.5), { 'stroke': '#2a2925', 'stroke-width': 2.6, 'stroke-linecap': 'round' }))
  out.push(faceRectY(44, 236, 302, 326, 130.5, '#33312c', '#4f4c45', 1))
  out.push(faceRectY(50, 230, 306, 322, 130.7, 'none', '#484540', 1))
  out.push(line(w(62, 130.8, 316), w(176, 130.8, 316), { 'stroke': '#8b867c', 'stroke-width': 2.4 }))
  out.push(line(w(62, 130.8, 311), w(148, 130.8, 311), { 'stroke': '#66625a', 'stroke-width': 1.6 }))
  out.push(line(w(62, 130.8, 307), w(112, 130.8, 307), { 'stroke': '#66625a', 'stroke-width': 1.6 }))
  out.push(faceRectY(820, 970, 300, 328, 130.5, '#2a2925', '#4f4c45', 1))
  const lamp = running ? C.accent : '#5c574e'

  out.push(poly(circleY(842, 130.8, 314, 4.6, 18), { 'fill': lamp, 'stroke': running ? C.accentDark : '#3c3a34', 'stroke-width': 1 }))
  out.push(poly(circleY(862, 130.8, 314, 4.2, 18), { 'fill': '#6e6a61', 'stroke': '#3c3a34', 'stroke-width': 1 }))
  out.push(poly(circleY(881, 130.8, 314, 4.2, 18), { 'fill': '#6e6a61', 'stroke': '#3c3a34', 'stroke-width': 1 }))
  out.push(poly(circleY(928, 130.8, 314, 9.5, 24), { 'fill': C.metalFront, 'stroke': C.metalLine, 'stroke-width': 1 }))
  out.push(line(w(928, 130.9, 314), w(935, 130.9, 321), { 'stroke': C.metalLine, 'stroke-width': 1.6 }))
  out.push(faceDotY(834, 130.8, 306, 1.5, C.metalSide), faceDotY(956, 130.8, 306, 1.5, C.metalSide))
  out.push(line(w(0, 130.4, 292.4), w(990, 130.4, 292.4), { 'stroke': '#615d55', 'stroke-width': 1.6 }))

  return out.join('')
}

function beltCleats(s: SceneState): string {
  const out: string[] = []
  const shift = (s.xL - PANEL.x0) % 26

  for (let x = 36 + shift; x < 982; x += 26) {
    if (x < 40)
      continue
    out.push(line(w(x, -62, 112.3), w(x, 58, 112.3), { 'stroke': '#191815', 'stroke-width': 1.4, 'opacity': 0.55 }))
  }

  return out.join('')
}

function panelBase(s: SceneState): string {
  const out: string[] = []
  const { xL, xR } = s
  const yB = PANEL.yBack
  const yE = PANEL.yEdge
  const z0 = PANEL.zBottom
  const z1 = PANEL.zTop

  out.push(poly([w(xL, yB, z1), w(xR, yB, z1), w(xR, yE, z1), w(xL, yE, z1)], { 'fill': 'url(#eb-wood)', 'stroke': C.woodEdge, 'stroke-width': 1.1 }))
  for (const y of [-50, -34, -16, 2, 20, 38, 52]) {
    const a = xL + 8 + (y % 7)
    const b = xR - 10 - ((y * 3) % 9)

    out.push(line(w(a, y, z1 + 0.15), w(b, y, z1 + 0.15), { 'stroke': C.woodGrain, 'stroke-width': 1.1, 'opacity': 0.5, 'stroke-linecap': 'round' }))
    if (b - a > 120)
      out.push(line(w(a + 40, y + 3, z1 + 0.15), w(a + 110, y + 3, z1 + 0.15), { 'stroke': C.woodGrain, 'stroke-width': 1, 'opacity': 0.35, 'stroke-linecap': 'round' }))
  }
  out.push(poly([w(xL, yE, z0), w(xR, yE, z0), w(xR, yE, z1), w(xL, yE, z1)], { 'fill': s.rawTo > s.rawFrom ? C.core : C.core, 'stroke': C.woodEdge, 'stroke-width': 1.2 }))

  if (s.rawTo > s.rawFrom) {
    out.push(poly([w(s.rawFrom, yE + 0.2, z0 + 1.4), w(s.rawTo, yE + 0.2, z0 + 1.4), w(s.rawTo, yE + 0.2, z1 - 1.4), w(s.rawFrom, yE + 0.2, z1 - 1.4)], { fill: C.coreRaw, opacity: 0.55 }))
    const zig: P2[] = []
    let up = true

    for (let x = Math.max(s.rawFrom, xL + 2); x <= s.rawTo; x += 6) {
      zig.push(w(x, yE + 0.4, up ? z1 - 4.6 : z1 - 2.2))
      up = !up
    }
    if (zig.length > 1)
      out.push(pline(zig, { 'stroke': C.speckDark, 'stroke-width': 1.2, 'opacity': 0.75 }))
  }

  for (const [zA, zB] of [[z1 - 1.4, z1], [z0, z0 + 1.4]] as [number, number][]) {
    out.push(poly([w(xL, yE + 0.3, zA), w(xR, yE + 0.3, zA), w(xR, yE + 0.3, zB), w(xL, yE + 0.3, zB)], { fill: C.laminate }))
    out.push(line(w(xL, yE + 0.4, zB === z1 ? z1 - 0.2 : z0 + 1.2), w(xR, yE + 0.4, zB === z1 ? z1 - 0.2 : z0 + 1.2), { 'stroke': '#a17c58', 'stroke-width': 0.8, 'opacity': 0.6 }))
  }
  out.push(line(w(xL, yE + 0.45, z1), w(xR, yE + 0.45, z1), { 'stroke': C.woodEdge, 'stroke-width': 1.2 }))

  const speckOut: string[] = []
  const rows = [z0 + 3.6, z0 + 6.4, z0 + 9.2, z0 + 11.6]

  for (let i = 0; i * 7 < PANEL.len; i++) {
    const x = xL + 4 + i * 7

    if (x > xR - 3)
      break
    for (let j = 0; j < rows.length; j++) {
      const jx = x + (mulberry(i * 13 + j * 7) - 0.5) * 4
      const jz = rows[j]! + (mulberry(i * 5 + j * 17) - 0.5) * 1.6

      if (jz < z0 + 2 || jz > z1 - 2)
        continue
      const light = mulberry(i * 3 + j * 11) > 0.7

      speckOut.push(faceDotY(jx, yE + 0.5, jz, 0.85, light ? C.speckLight : C.speckDark, light ? 0.75 : 0.6))
    }
  }
  out.push(speckOut.join(''))

  out.push(poly([w(xR, yB, z0), w(xR, yE, z0), w(xR, yE, z1), w(xR, yB, z1)], { 'fill': C.coreRaw, 'stroke': C.woodEdge, 'stroke-width': 1.2 }))
  for (const [zA, zB] of [[z1 - 1.4, z1], [z0, z0 + 1.4]] as [number, number][])
    out.push(poly([w(xR + 0.2, yB, zA), w(xR + 0.2, yE, zA), w(xR + 0.2, yE, zB), w(xR + 0.2, yB, zB)], { fill: C.laminate }))
  for (let i = 0; i < 18; i++) {
    const yy = yB + 6 + i * 6.6 + mulberry(i * 19) * 3
    const zz = z0 + 4 + mulberry(i * 23) * 8

    out.push(faceDotY(xR, yE, zz, 0.1, C.speckDark, 0))
    out.push(dots([w(xR + 0.3, yy, zz)], 0.85, i % 3 === 0 ? C.speckLight : C.speckDark, 0.65))
  }
  out.push(line(w(xR + 0.4, yB, z1), w(xR + 0.4, yE, z1), { 'stroke': C.woodEdge, 'stroke-width': 1.2 }))

  return out.join('')
}

function bandQuad(x0: number, x1: number, y: number, zA: number, zB: number): P2[] {
  return [w(x0, y, zA), w(x1, y, zA), w(x1, y, zB), w(x0, y, zB)]
}

function tapeTrimmed(x0: number, x1: number): string {
  if (x1 - x0 <= 0.5)
    return ''
  const ch = Math.min(2.2, (x1 - x0) / 3)
  const y = TAPE.y
  const z0 = PANEL.zBottom
  const z1 = PANEL.zTop
  const pts: P2[] = [
    w(x0 + ch, y, z0),
    w(x1 - ch, y, z0),
    w(x1, y, z0 + ch),
    w(x1, y, z1 - ch),
    w(x1 - ch, y, z1),
    w(x0 + ch, y, z1),
    w(x0, y, z1 - ch),
    w(x0, y, z0 + ch),
  ]
  let out = poly(pts, { 'fill': 'url(#eb-tape)', 'stroke': C.accentDark, 'stroke-width': 0.9, 'stroke-linejoin': 'round' })

  out += line(w(x0 + ch, y + 0.3, z1 - 2.6), w(x1 - ch, y + 0.3, z1 - 2.6), { 'stroke': C.accentHi, 'stroke-width': 0.9, 'opacity': 0.7, 'stroke-linecap': 'round' })
  out += line(w(x0 + ch, y + 0.3, z0 + 2), w(x1 - ch, y + 0.3, z0 + 2), { 'stroke': C.accentDark, 'stroke-width': 0.9, 'opacity': 0.55 })
  out += poly([w(x0 + 1.5, TAPE.y - 2, z1 + 0.5), w(x1 - 1.5, TAPE.y - 2, z1 + 0.5), w(x1 - 1.5, y + 0.3, z1 + 0.5), w(x0 + 1.5, y + 0.3, z1 + 0.5)], { 'fill': C.accentLight, 'stroke': C.accentDark, 'stroke-width': 0.6 })

  return out
}

function tapeRaw(x0: number, x1: number): string {
  if (x1 - x0 <= 0.5)
    return ''
  const y = TAPE.y
  let out = poly(bandQuad(x0, x1, y, TAPE.zLow, TAPE.zHigh), { 'fill': 'url(#eb-tape)', 'stroke': C.accentDark, 'stroke-width': 1 })

  out += line(w(x0 + 1, y + 0.3, TAPE.zHigh - 2.4), w(x1 - 1, y + 0.3, TAPE.zHigh - 2.4), { 'stroke': C.accentHi, 'stroke-width': 1, 'opacity': 0.75, 'stroke-linecap': 'round' })
  out += line(w(x0 + 1, y + 0.3, TAPE.zLow + 2), w(x1 - 1, y + 0.3, TAPE.zLow + 2), { 'stroke': C.accentDeep, 'stroke-width': 0.9, 'opacity': 0.5 })
  out += line(w(x0, y, TAPE.zHigh), w(x1, y, TAPE.zHigh), { 'stroke': C.accentDark, 'stroke-width': 1 })
  out += line(w(x0, y, TAPE.zLow), w(x1, y, TAPE.zLow), { 'stroke': C.accentDark, 'stroke-width': 1 })

  return out
}

function panelOverlays(s: SceneState): string {
  const out: string[] = []
  const { xL, xR } = s
  const yE = PANEL.yEdge

  if (s.beadTo > s.beadFrom) {
    out.push(poly(bandQuad(s.beadFrom, s.beadTo, yE + 0.55, 115.2, 122.8), { 'fill': C.glue, 'stroke': '#c69a3e', 'stroke-width': 0.7 }))
    out.push(line(w(s.beadFrom + 1, yE + 0.75, 120.8), w(s.beadTo - 1, yE + 0.75, 120.8), { 'stroke': C.glueHi, 'stroke-width': 1.4, 'opacity': 0.95, 'stroke-linecap': 'round' }))
  }
  if (s.filmTo > s.filmFrom) {
    out.push(poly([w(s.filmFrom, 50, PANEL.zTop + 0.45), w(s.filmTo, 50, PANEL.zTop + 0.45), w(s.filmTo, yE - 1, PANEL.zTop + 0.45), w(s.filmFrom, yE - 1, PANEL.zTop + 0.45)], { fill: C.glue, opacity: 0.5 }))
    out.push(line(w(s.filmFrom, 53, PANEL.zTop + 0.55), w(s.filmTo, 53, PANEL.zTop + 0.55), { 'stroke': '#f3d68a', 'stroke-width': 1.5, 'opacity': 0.9 }))
  }

  const clipPoly = [w(xL - TAPE.tail - 2, TAPE.y, 100), w(xR + 2, TAPE.y, 100), w(xR + 2, TAPE.y, 138), w(xL - TAPE.tail - 2, TAPE.y, 138)].map(p => `${p[0]},${p[1]}`).join(' ')
  const clipped: string[] = []

  if (s.gluedTo > s.gluedFrom) {
    const rawTo = Math.min(s.gluedTo, STATION.trimX)

    if (rawTo > s.gluedFrom)
      clipped.push(tapeRaw(s.gluedFrom, rawTo))
    const trimmedFrom = Math.max(s.gluedFrom, STATION.trimX)

    if (s.gluedTo > trimmedFrom)
      clipped.push(tapeTrimmed(trimmedFrom, s.gluedTo))
  }
  if (s.tailTo > s.tailFrom)
    clipped.push(tapeRaw(s.tailFrom, s.tailTo))

  let body = ''

  if (s.filmTo > s.filmFrom && s.gluedTo > s.gluedFrom) {
    const shineFrom = Math.max(s.gluedFrom, STATION.polish2X)
    const shineTo = s.gluedTo

    if (shineTo > shineFrom) {
      body += line(w(shineFrom + 2, TAPE.y + 0.5, PANEL.zTop - 1.6), w(shineTo - 2, TAPE.y + 0.5, PANEL.zTop - 1.6), { 'stroke': '#fff', 'stroke-width': 1.2, 'opacity': 0.35, 'stroke-linecap': 'round' })
      body += line(w(shineFrom + 2, TAPE.y + 0.5, PANEL.zTop - 5.4), w(shineTo - 2, TAPE.y + 0.5, PANEL.zTop - 5.4), { 'stroke': C.accentHi, 'stroke-width': 1.2, 'opacity': 0.4, 'stroke-linecap': 'round' })
    }
  }

  out.push(`<defs><clipPath id="eb-panel-clip"><polygon points="${clipPoly}"/></clipPath></defs>`)
  out.push(`<g clip-path="url(#eb-panel-clip)">${clipped.join('')}${body}</g>`)

  return out.join('')
}

function panelGroup(s: SceneState): string {
  return `<g id="eb-panel">${panelBase(s)}${panelOverlays(s)}</g>`
}

function feedRoller(x: number, s: SceneState): string {
  const cz = 148
  const rad = 22
  const y1 = 50
  const out: string[] = []

  out.push(cylY(x, -42, y1, cz, rad, { body: 'url(#eb-drum)', cap: C.metalTop, line: C.metalLine, lw: 1.1, n: 40 }))
  out.push(poly(circleY(x, y1 + 0.3, cz, rad - 4.6, 36), { 'fill': 'none', 'stroke': C.metalLine, 'stroke-width': 0.9, 'opacity': 0.75 }))
  for (let k = 0; k < 6; k++) {
    const a = -s.feedAngle + k * Math.PI / 3

    out.push(line(rotY(x, cz, 17, a, y1 + 0.5), rotY(x, cz, 6.4, a, y1 + 0.5), { 'stroke': '#3b3934', 'stroke-width': 2.6, 'stroke-linecap': 'round' }))
  }
  out.push(poly(circleY(x, y1 + 0.5, cz, 6, 24), { 'fill': C.metalFront, 'stroke': C.metalLine, 'stroke-width': 1 }))
  out.push(poly(circleY(x, y1 + 0.6, cz, 1.8, 12), { fill: C.graphiteFront }))
  out.push(poly(circleY(x, y1 + 0.4, cz + 13.5, 1.5, 10), { fill: '#2f2d28', opacity: 0.85 }))

  return out.join('')
}

function feedRollers(s: SceneState): string {
  return `<g id="eb-rollers">${[100, 180, 260].map(x => feedRoller(x, s)).join('')}</g>`
}

function millChips(s: SceneState): string {
  if (!s.cutActive)
    return ''
  const out: string[] = []

  for (let i = 0; i < 8; i++) {
    const life = frac(s.p * 58 + i * 0.29)
    const dx = 8 + 34 * life + (mulberry(i * 3) - 0.5) * 8
    const dy = 5 + 10 * life
    const dz = 14 * Math.sin(life * Math.PI) - 36 * life * life
    const size = 1.5 + mulberry(i * 7) * 1.4
    const p = w(STATION.cutX - 4 + dx, 62 + dy, 116 + dz)

    out.push(`<rect x="${r1(p[0] - size)}" y="${r1(p[1] - size * 0.7)}" width="${r1(size * 2)}" height="${r1(size * 1.4)}" fill="${i % 3 === 0 ? C.speckLight : i % 3 === 1 ? C.core : C.speckDark}" opacity="${r1(1 - life)}" transform="rotate(${r1(life * 180 + i * 40)} ${p[0]} ${p[1]})"/>`)
  }

  return out.join('')
}

function preMill(s: SceneState): string {
  const out: string[] = []

  out.push(cylZ(300, 78, 196, 274, 4.5, { body: 'url(#eb-drum)', cap: C.metalTop, line: C.metalLine, lw: 0.9, n: 20 }))
  out.push(cylZ(300, 78, 232, 240, 6.4, { body: 'url(#eb-drum)', cap: C.metalTop, line: C.metalLine, lw: 0.9, n: 20 }))
  out.push(box(286, 314, 62, 96, 156, 196, { top: C.graphiteTop, front: C.graphiteFront, side: C.graphiteSide, line: C.graphiteInk }))
  out.push(faceRectY(290, 310, 164, 188, 96.3, '#2f2d28', '#4d4a43', 0.8))
  out.push(line(w(294, 96.5, 180), w(306, 96.5, 180), { 'stroke': '#6a655c', 'stroke-width': 1.6 }))
  out.push(line(w(294, 96.5, 174), w(302, 96.5, 174), { 'stroke': '#6a655c', 'stroke-width': 1.6 }))
  out.push(faceDotY(298, 96.6, 160, 1.4, C.metalSide), faceDotY(302, 96.6, 160, 1.4, C.metalSide))
  out.push(cylZ(300, 78, 96, 150, 17, { body: 'url(#eb-drum)', cap: C.metalTop, line: C.metalLine, lw: 1.1, n: 40 }))
  for (let k = 0; k < 4; k++) {
    const a = s.cutAngle * 1.4 + k * Math.PI / 2

    out.push(cylinderFlute(300, 78, 17, 100, 146, a, 4))
  }
  out.push(cylZ(300, 78, 150, 156, 7, { body: 'url(#eb-drum-dark)', cap: C.metalFront, line: C.metalLine, lw: 0.9, n: 24 }))
  const capZ = 150.3

  for (let k = 0; k < 4; k++) {
    const a = s.cutAngle * 1.4 + k * Math.PI / 2

    out.push(line(rotZ(300, 78, 5.5, a, capZ), rotZ(300, 78, 14.6, a, capZ), { 'stroke': C.graphiteFront, 'stroke-width': 2.2, 'stroke-linecap': 'round' }))
    out.push(line(rotZ(300, 78, 15.3, a + 0.35, capZ), rotZ(300, 78, 17, a + 0.35, capZ), { 'stroke': C.metalLine, 'stroke-width': 1.2 }))
  }
  out.push(poly(circleZ(300, 78, capZ, 4.4, 20), { 'fill': C.metalFront, 'stroke': C.metalLine, 'stroke-width': 0.9 }))
  out.push(dots([w(300, 78, capZ + 0.4)], 1.4, C.graphiteFront))
  out.push(millChips(s))

  return `<g id="eb-mill">${out.join('')}</g>`
}

function cylinderFlute(cx: number, cy: number, rad: number, z0: number, z1: number, angle: number, width: number): string {
  const ax = Math.cos(angle)
  const ay = Math.sin(angle)

  if (!visibleNormal(ax, ay))
    return ''
  const a = w(cx + rad * ax, cy + rad * ay, z0 + 1)
  const a2 = angle + 0.32
  const b = w(cx + rad * Math.cos(a2), cy + rad * Math.sin(a2), z1 - 3)

  return line(a, b, { 'stroke': '#3c3a35', 'stroke-width': width, 'stroke-linecap': 'round', 'opacity': 0.8 })
}

function glueStation(s: SceneState): string {
  const out: string[] = []

  out.push(box(406, 436, 74, 108, 96, 126, { top: C.metalTop, front: C.graphiteFront, side: C.graphiteSide, line: C.graphiteInk }))
  out.push(faceRectY(409, 433, 100, 122, 108.4, '#2c2a25', '#4d4a43', 0.8))
  out.push(faceRectY(412, 428, 104, 118, 108.6, C.glue, '#c69a3e', 0.7))
  out.push(line(w(414, 108.8, 114.5), w(426, 108.8, 114.5), { 'stroke': C.glueHi, 'stroke-width': 1.4, 'stroke-linecap': 'round' }))
  out.push(line(w(414, 108.8, 108), w(426, 108.8, 108), { 'stroke': '#8b6c2e', 'stroke-width': 1.1 }))
  out.push(faceDotY(412, 108.5, 99.5, 1.2, C.metalSide), faceDotY(430, 108.5, 99.5, 1.2, C.metalSide))
  out.push(poly([w(408, 76, 126.4), w(434, 76, 126.4), w(434, 106, 126.4), w(408, 106, 126.4)], { 'fill': C.glue, 'stroke': '#b98f36', 'stroke-width': 0.9 }))
  out.push(line(w(412, 82, 126.6), w(430, 82, 126.6), { 'stroke': C.glueHi, 'stroke-width': 1.6, 'stroke-linecap': 'round' }))
  out.push(line(w(412, 102, 126.6), w(424, 102, 126.6), { 'stroke': '#8b6c2e', 'stroke-width': 1.4, 'stroke-linecap': 'round' }))
  out.push(box(433, 446, 72, 82, 112, 126, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.8 }))
  out.push(cylY(444, 62, 76, 121, 10, { body: 'url(#eb-drum)', cap: C.metalTop, line: C.metalLine, lw: 1, n: 30 }))
  for (let k = 0; k < 4; k++) {
    const a = s.feedAngle * 1.2 + k * Math.PI / 2

    out.push(line(rotY(444, 121, 8.8, a, 76.3), rotY(444, 121, 3.4, a, 76.3), { 'stroke': '#3b3934', 'stroke-width': 2, 'stroke-linecap': 'round' }))
  }
  out.push(poly(circleY(444, 76.5, 121, 3.2, 18), { 'fill': C.metalFront, 'stroke': C.metalLine, 'stroke-width': 0.9 }))
  if (s.glueActive)
    out.push(poly(circleY(444, 60.5, 121, 2.4, 14), { 'fill': C.glue, 'stroke': '#c69a3e', 'stroke-width': 0.6 }))

  return `<g id="eb-glue">${out.join('')}</g>`
}

function freeRibbon(): string {
  const pts: [number, number, number][] = [
    [513.5, 90, 227],
    [524, 92, 196],
    [529, 78, 164],
    [536, 64, 119],
  ]
  const hw = 15
  const out: string[] = []

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]!
    const b = pts[i + 1]!
    const quad: P2[] = [
      w(a[0], a[1], a[2] - hw),
      w(b[0], b[1], b[2] - hw),
      w(b[0], b[1], b[2] + hw),
      w(a[0], a[1], a[2] + hw),
    ]

    out.push(poly(quad, { 'fill': 'url(#eb-tape)', 'stroke': C.accentDark, 'stroke-width': 0.9, 'stroke-linejoin': 'round' }))
    out.push(line(w(a[0], a[1] - 0.4, a[2] + hw - 4), w(b[0], b[1] - 0.4, b[2] + hw - 4), { 'stroke': C.accentHi, 'stroke-width': 1.2, 'opacity': 0.8, 'stroke-linecap': 'round' }))
  }

  return out.join('')
}

function guideRoller(cx: number, y0: number, y1: number, cz: number, rad: number, angle: number): string {
  const out: string[] = []

  out.push(cylY(cx, y0, y1, cz, rad, { body: 'url(#eb-drum)', cap: C.metalTop, line: C.metalLine, lw: 0.9, n: 28 }))
  for (let k = 0; k < 3; k++) {
    const a = angle + k * Math.PI * 2 / 3

    out.push(line(rotY(cx, cz, rad - 2, a, y1 + 0.3), rotY(cx, cz, 2.2, a, y1 + 0.3), { 'stroke': '#3b3934', 'stroke-width': 1.8, 'stroke-linecap': 'round' }))
  }
  out.push(poly(circleY(cx, y1 + 0.5, cz, 2.4, 14), { 'fill': C.metalFront, 'stroke': C.metalLine, 'stroke-width': 0.8 }))

  return out.join('')
}

function tapeStation(s: SceneState): string {
  const out: string[] = []
  const cx = 470
  const cy = 102
  const z0 = 212
  const z1 = 242
  const rad = 46
  const body = hull([...circleZ(cx, cy, z0, rad, 44), ...circleZ(cx, cy, z1, rad, 44)])

  out.push(poly(body, { 'fill': 'url(#eb-drum-coil)', 'stroke': C.accentDeep, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }))
  out.push(poly(circleZ(cx, cy, z1, rad, 44), { 'fill': '#f57c2f', 'stroke': C.accentDeep, 'stroke-width': 1.2 }))
  for (const rr of [42, 37.5, 33, 28.5, 24, 19.5]) {
    const a0 = s.coilAngle
    const arc: P2[] = []

    for (let i = 0; i <= 10; i++) {
      const t = a0 + (i / 10) * Math.PI * 1.72

      arc.push(rotZ(cx, cy, rr, t, z1 + 0.25))
    }
    out.push(pline(arc, { 'stroke': C.accentDark, 'stroke-width': 1.3, 'opacity': 0.6 }))
  }
  for (let k = 0; k < 3; k++) {
    const a = -s.coilAngle + k * Math.PI * 2 / 3 + 0.4

    out.push(line(rotZ(cx, cy, 17, a, z1 + 0.4), rotZ(cx, cy, 44, a, z1 + 0.4), { 'stroke': C.accentDeep, 'stroke-width': 1.8, 'stroke-linecap': 'round' }))
    const notch: P2[] = [rotZ(cx, cy, 42.5, a + 0.05, z1 + 0.4), rotZ(cx, cy, 45.5, a, z1 + 0.4), rotZ(cx, cy, 42.5, a - 0.05, z1 + 0.4)]

    out.push(poly(notch, { fill: C.accentDeep, opacity: 0.85 }))
  }
  out.push(poly(circleZ(cx, cy, z1 + 0.5, 15.5, 28), { 'fill': C.graphiteDeep, 'stroke': C.accentDeep, 'stroke-width': 1 }))
  out.push(poly(circleZ(cx, cy, z1 + 0.6, 7.5, 22), { 'fill': C.metalFront, 'stroke': C.metalLine, 'stroke-width': 1 }))
  out.push(poly(circleZ(cx, cy, z1 + 0.7, 2.6, 12), { fill: C.metalLine }))
  out.push(box(458, 482, 96, 118, 274, 292, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
  out.push(faceDotY(464, 118.3, 283, 1.5, C.metalLine), faceDotY(476, 118.3, 283, 1.5, C.metalLine))
  out.push(freeRibbon())
  out.push(guideRoller(524, 82, 100, 196, 8.5, s.guideAngle))
  out.push(guideRoller(529, 68, 88, 164, 8, -s.guideAngle * 1.2))

  return `<g id="eb-tape-path">${out.join('')}</g>`
}

function pressRoller(s: SceneState): string {
  const out: string[] = []
  const cx = 544
  const cy = 86
  const rad = 24

  out.push(cylZ(cx, cy, 92, 154, rad, { body: 'url(#eb-drum-dark)', cap: '#8f8c85', line: C.metalLine, lw: 1.1, n: 44 }))
  const cz = 154.2

  out.push(poly(circleZ(cx, cy, cz, rad - 1.4, 40), { 'fill': 'url(#eb-press-face)', 'stroke': C.metalLine, 'stroke-width': 1 }))
  for (let k = 0; k < 4; k++) {
    const a = -s.pressAngle + k * Math.PI / 2

    out.push(line(rotZ(cx, cy, 15, a, cz + 0.4), rotZ(cx, cy, 22.4, a, cz + 0.4), { 'stroke': '#2f2d28', 'stroke-width': 3, 'stroke-linecap': 'round' }))
    const wedge: P2[] = [rotZ(cx, cy, 19.5, a + 0.12, cz + 0.4), rotZ(cx, cy, 22.6, a + 0.12, cz + 0.4), rotZ(cx, cy, 22.6, a + 0.34, cz + 0.4)]

    out.push(poly(wedge, { fill: C.accent, opacity: 0.85 }))
  }
  out.push(cylZ(cx, cy, 154, 180, 11, { body: 'url(#eb-drum-dark)', cap: C.graphiteTop, line: C.graphiteInk, lw: 1, n: 30 }))
  out.push(poly(circleZ(cx, cy, 180.3, 8.4, 26), { 'fill': 'none', 'stroke': '#5c5850', 'stroke-width': 1 }))
  for (let k = 0; k < 8; k++)
    out.push(line(rotZ(cx, cy, 8.6, k * Math.PI / 4, 180.3), rotZ(cx, cy, 10.6, k * Math.PI / 4, 180.3), { 'stroke': '#6a655c', 'stroke-width': 1.2 }))
  out.push(poly(circleZ(cx, cy, 180.4, 3.4, 18), { 'fill': C.metalFront, 'stroke': C.metalLine, 'stroke-width': 0.8 }))
  out.push(box(539, 549, 98, 112, 180, 274, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))

  return `<g id="eb-press">${out.join('')}</g>`
}

function topTrimmer(s: SceneState): string {
  const out: string[] = []

  out.push(box(654, 666, 74, 88, 104, 140, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
  out.push(cylY(660, 64, 67, 109, 9.5, { body: 'url(#eb-drum)', cap: C.metalTop, line: C.metalLine, lw: 0.9, n: 26 }))
  for (let k = 0; k < 8; k++) {
    const a = -s.trimAngle * 2 + k * Math.PI / 4

    out.push(poly([rotY(660, 109, 8.4, a - 0.2, 67.3), rotY(660, 109, 10.8, a, 67.3), rotY(660, 109, 8.4, a + 0.2, 67.3)], { 'fill': C.metalTop, 'stroke': C.metalLine, 'stroke-width': 0.6 }))
  }
  out.push(poly(circleY(660, 67.5, 109, 3, 14), { 'fill': C.metalFront, 'stroke': C.metalLine, 'stroke-width': 0.8 }))
  out.push(cylY(660, 68, 70, 128, 13.5, { body: 'url(#eb-drum)', cap: C.metalTop, line: C.metalLine, lw: 1, n: 36 }))
  const y = 70.3

  for (let k = 0; k < 10; k++) {
    const a = s.trimAngle * 2 + k * Math.PI / 5
    const r0 = 11.6
    const r1 = 15.4
    const wp: P2[] = [rotY(660, 128, r0, a - 0.16, y), rotY(660, 128, r1, a, y), rotY(660, 128, r0, a + 0.16, y)]

    out.push(poly(wp, { 'fill': C.metalTop, 'stroke': C.metalLine, 'stroke-width': 0.7 }))
  }
  out.push(poly(circleY(660, y + 0.1, 128, 12.4, 34), { 'fill': 'none', 'stroke': C.metalLine, 'stroke-width': 0.9, 'opacity': 0.8 }))
  for (let k = 0; k < 4; k++) {
    const a = s.trimAngle * 2 + k * Math.PI / 2

    out.push(line(rotY(660, 128, 4.6, a, y + 0.2), rotY(660, 128, 10.6, a, y + 0.2), { 'stroke': C.graphiteFront, 'stroke-width': 2, 'stroke-linecap': 'round' }))
  }
  out.push(poly(circleY(660, y + 0.3, 128, 4.4, 20), { 'fill': C.metalFront, 'stroke': C.metalLine, 'stroke-width': 0.9 }))
  out.push(cylY(660, 70, 92, 128, 5, { body: 'url(#eb-drum-dark)', cap: C.metalFront, line: C.metalLine, lw: 0.9, n: 20 }))
  out.push(box(644, 676, 78, 104, 140, 176, { top: C.graphiteTop, front: C.graphiteFront, side: C.graphiteSide, line: C.graphiteInk }))
  out.push(faceRectY(648, 672, 148, 168, 104.3, '#2f2d28', '#4d4a43', 0.8))
  out.push(line(w(652, 104.5, 160), w(668, 104.5, 160), { 'stroke': '#6a655c', 'stroke-width': 1.8 }))
  out.push(faceDotY(650, 104.5, 146, 1.3, C.metalSide), faceDotY(670, 104.5, 146, 1.3, C.metalSide))

  return `<g id="eb-top-trim">${out.join('')}</g>`
}

function endTrimmer(s: SceneState): string {
  const out: string[] = []
  const dyWorld = 18 * (1 - s.headIn)
  const pRest = proj(0, 0, 0)
  const pMoved = proj(0, dyWorld, 0)
  const dx = r1(pMoved[0] - pRest[0])
  const dy = r1(pMoved[1] - pRest[1])

  out.push(box(614, 630, 104, 122, 186, 214, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
  out.push(box(608, 640, 82, 108, 164, 200, { top: C.graphiteTop, front: C.graphiteFront, side: C.graphiteSide, line: C.graphiteInk }))
  out.push(faceRectY(612, 636, 172, 192, 108.3, '#2f2d28', '#4d4a43', 0.8))
  out.push(line(w(616, 108.5, 186), w(632, 108.5, 186), { 'stroke': '#6a655c', 'stroke-width': 1.8 }))
  out.push(line(w(616, 108.5, 179), w(626, 108.5, 179), { 'stroke': '#6a655c', 'stroke-width': 1.8 }))
  for (let k = 0; k < 3; k++)
    out.push(line(w(610, 108.4, 170 + k * 6), w(606, 108.4, 170 + k * 6), { 'stroke': '#4d4a43', 'stroke-width': 1.4 }))
  out.push(box(618, 630, 76, 90, 138, 164, { top: C.metalTop, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.9 }))
  out.push(cylY(624, 69, 82, 119, 4.4, { body: 'url(#eb-drum-dark)', cap: C.metalFront, line: C.metalLine, lw: 0.9, n: 20 }))
  out.push(cylY(624, 66, 69, 119, 16, { body: 'url(#eb-drum)', cap: C.metalTop, line: C.metalLine, lw: 1, n: 38 }))
  const y = 69.4

  for (let k = 0; k < 8; k++) {
    const a = s.trimAngle * 2.4 + k * Math.PI / 4

    out.push(poly([rotY(624, 119, 14.4, a - 0.18, y), rotY(624, 119, 18, a, y), rotY(624, 119, 14.4, a + 0.18, y)], { 'fill': C.metalTop, 'stroke': C.metalLine, 'stroke-width': 0.7 }))
  }
  for (let k = 0; k < 4; k++) {
    const a = s.trimAngle * 2.4 + k * Math.PI / 2

    out.push(line(rotY(624, 119, 5.4, a, y + 0.2), rotY(624, 119, 12.6, a, y + 0.2), { 'stroke': C.graphiteFront, 'stroke-width': 2.2, 'stroke-linecap': 'round' }))
  }
  out.push(poly(circleY(624, y + 0.3, 119, 5, 20), { 'fill': C.metalFront, 'stroke': C.metalLine, 'stroke-width': 0.9 }))

  return `<g id="eb-end-trim" transform="translate(${dx} ${dy})">${out.join('')}</g>`
}

function polishStation(s: SceneState): string {
  const out: string[] = []

  out.push(box(722, 728, 58, 74, 118, 132, { top: C.chrome, front: C.metalFront, side: C.metalSide, line: C.metalLine, lw: 0.8 }))
  out.push(line(w(728, 58.4, 130.5), w(728, 74, 130.5), { 'stroke': C.metalLine, 'stroke-width': 1.2 }))
  const wheels: [number, number][] = [[762, 21], [796, 18]]

  for (const [x, rad] of wheels) {
    out.push(cylZ(x, 80, 100, 132, rad, { body: 'url(#eb-brush)', cap: '#cfc8ba', line: C.metalLine, lw: 1.1, n: 40 }))
    for (let k = 0; k < 26; k++) {
      const a = s.polishAngle + (k * Math.PI * 2) / 26
      const r0 = rad - 6.4
      const r1 = rad - 1.2

      out.push(line(rotZ(x, 80, r0, a, 132.3), rotZ(x, 80, r1, a + 0.06, 132.3), { 'stroke': k % 2 === 0 ? '#7c7568' : '#9b9486', 'stroke-width': 1.3, 'stroke-linecap': 'round' }))
    }
    for (let k = 0; k < 4; k++) {
      const a = -s.polishAngle * 1.3 + k * Math.PI / 2

      out.push(line(rotZ(x, 80, 11, a, 132.5), rotZ(x, 80, rad - 5.6, a, 132.5), { 'stroke': '#5a5447', 'stroke-width': 2.2, 'stroke-linecap': 'round' }))
    }
    out.push(cylZ(x, 80, 132, 162, 12, { body: 'url(#eb-drum-dark)', cap: C.graphiteTop, line: C.graphiteInk, lw: 1, n: 30 }))
    out.push(poly(circleZ(x, 80, 162.3, 9.5, 26), { 'fill': 'none', 'stroke': '#5c5850', 'stroke-width': 1 }))
    for (let k = 0; k < 6; k++)
      out.push(line(rotZ(x, 80, 9.6, k * Math.PI / 3, 162.4), rotZ(x, 80, 12, k * Math.PI / 3, 162.4), { 'stroke': '#6a655c', 'stroke-width': 1.1 }))
    out.push(poly(circleZ(x, 80, 162.4, 5.5, 20), { 'fill': C.metalFront, 'stroke': C.metalLine, 'stroke-width': 0.9 }))
    out.push(dots([w(x, 80, 162.8)], 1.4, C.graphiteFront))
  }
  if (s.polishActive) {
    for (let i = 0; i < 5; i++) {
      const life = frac(s.p * 46 + i * 0.23)
      const ox = STATION.scrapeX - 4 - 6 * life + (mulberry(i * 5) - 0.5) * 6
      const oz = 128 - 22 * life * life - 4 * life
      const a = w(ox, 64 + 10 * life, oz)
      const b = w(ox - 2.5, 64 + 10 * life, oz - 3.2 - 2 * life)

      out.push(pline([a, w(ox - 1.4, 64 + 10 * life, oz - 1.8), b], { 'stroke': C.glue, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'opacity': r1(1 - life) }))
    }
  }

  return `<g id="eb-polish">${out.join('')}</g>`
}

function effects(s: SceneState): string {
  const out: string[] = []

  if (s.offcut) {
    const o = s.offcut
    const hw = TAPE.tail / 2
    const hh = (TAPE.zHigh - TAPE.zLow) / 2
    const ca = Math.cos(o.rot * DEG)
    const sa = Math.sin(o.rot * DEG)
    const corners: [number, number, number][] = [
      [-hw, -hh],
      [hw, -hh],
      [hw, hh],
      [-hw, hh],
    ].map(([dx, dz]) => [o.cx + dx! * ca - dz! * sa, o.cy, o.cz + dx! * sa + dz! * ca] as [number, number, number])
    const pts = corners.map(c => w(c[0], c[1], c[2]))

    out.push(poly(pts, { 'fill': 'url(#eb-tape)', 'stroke': C.accentDark, 'stroke-width': 1, 'opacity': r1(1 - o.fall * o.fall * o.fall), 'stroke-linejoin': 'round' }))
    out.push(line(w(corners[0]![0], corners[0]![1] - 0.3, corners[0]![2]), w(corners[1]![0], corners[1]![1] - 0.3, corners[1]![2]), { 'stroke': C.accentHi, 'stroke-width': 1.2, 'opacity': r1((1 - o.fall * o.fall * o.fall) * 0.8) }))
  }

  return out.length > 0 ? `<g id="eb-effects">${out.join('')}</g>` : ''
}

export function sceneDynamic(s: SceneState): string {
  return [
    beltCleats(s),
    panelGroup(s),
    feedRollers(s),
    preMill(s),
    glueStation(s),
    tapeStation(s),
    pressRoller(s),
    topTrimmer(s),
    endTrimmer(s),
    polishStation(s),
    effects(s),
  ].filter(Boolean).join('')
}

export function closeUpBefore(): string {
  const out: string[] = []

  out.push(`<rect x="0" y="0" width="860" height="400" fill="#f7f2e9"/>`)
  out.push(`<rect x="0" y="52" width="860" height="146" fill="url(#eb-wood2)"/>`)
  for (const y of [76, 102, 128, 152, 176]) {
    out.push(`<path d="M0 ${y} H860" stroke="${C.woodGrain}" stroke-width="2" opacity=".42"/>`)
    out.push(`<path d="M${40 + y} ${y + 9} H${360 + y}" stroke="${C.woodGrain}" stroke-width="1.6" opacity=".32"/>`)
    out.push(`<path d="M${520 - y / 3} ${y - 8} H${820 - y / 4}" stroke="${C.woodGrain}" stroke-width="1.6" opacity=".3"/>`)
  }
  out.push(`<path d="M0 190 H860" stroke="#f0d6b2" stroke-width="3" opacity=".8"/>`)
  out.push(`<rect x="0" y="198" width="860" height="14" fill="${C.laminate}"/>`)
  out.push(`<path d="M0 202 H860" stroke="#a17c58" stroke-width="2" opacity=".7"/>`)
  out.push(`<rect x="0" y="212" width="860" height="92" fill="${C.core}"/>`)
  let speck = ''

  for (let i = 0; i < 190; i++) {
    const x = mulberry(i * 7 + 1) * 860
    const y = 218 + mulberry(i * 11 + 3) * 80
    const rx = 2 + mulberry(i * 13 + 5) * 3.4
    const ry = 1.2 + mulberry(i * 17 + 7) * 1.8
    const light = mulberry(i * 19 + 9) > 0.66

    speck += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${light ? C.speckLight : C.speckDark}" opacity="${light ? 0.85 : 0.72}"/>`
  }
  out.push(speck)
  out.push(`<rect x="0" y="304" width="860" height="14" fill="${C.laminate}"/>`)
  out.push(`<path d="M0 305 H860" stroke="#a17c58" stroke-width="2" opacity=".65"/>`)
  out.push(`<path d="M0 211 H860" stroke="${C.speckDark}" stroke-width="2.2" opacity=".55"/>`)
  for (const x of [214, 468, 646]) {
    out.push(`<path d="M${x} 212 L${x + 16} 224 L${x + 4} 232 L${x + 22} 242 Z" fill="#f7f2e9"/>`)
    out.push(`<path d="M${x - 2} 212 L${x + 16} 224 L${x + 4} 232 L${x + 22} 242" fill="none" stroke="${C.speckDark}" stroke-width="2" opacity=".8"/>`)
  }
  out.push(`<rect x="0" y="320" width="860" height="80" fill="url(#eb-shadow)"/>`)
  out.push(`<path d="M0 318 H860" stroke="${C.woodEdge}" stroke-width="2" opacity=".4"/>`)

  return out.join('')
}

export function closeUpAfter(): string {
  const out: string[] = []

  out.push(`<rect x="0" y="0" width="860" height="400" fill="#f7f2e9"/>`)
  out.push(`<rect x="0" y="52" width="860" height="146" fill="url(#eb-wood2)"/>`)
  for (const y of [76, 102, 128, 152, 176]) {
    out.push(`<path d="M0 ${y} H860" stroke="${C.woodGrain}" stroke-width="2" opacity=".42"/>`)
    out.push(`<path d="M${40 + y} ${y + 9} H${360 + y}" stroke="${C.woodGrain}" stroke-width="1.6" opacity=".32"/>`)
    out.push(`<path d="M${520 - y / 3} ${y - 8} H${820 - y / 4}" stroke="${C.woodGrain}" stroke-width="1.6" opacity=".3"/>`)
  }
  out.push(`<rect x="0" y="184" width="860" height="8" fill="${C.glue}" opacity=".5"/>`)
  out.push(`<path d="M0 187 H860" stroke="#d2a94a" stroke-width="2" opacity=".8"/>`)
  out.push(`<rect x="0" y="198" width="860" height="14" fill="${C.laminate}"/>`)
  out.push(`<rect x="0" y="212" width="860" height="92" fill="${C.core}"/>`)
  let speck = ''

  for (let i = 0; i < 90; i++) {
    const x = mulberry(i * 7 + 1) * 860
    const y = 218 + mulberry(i * 11 + 3) * 80
    const rx = 2 + mulberry(i * 13 + 5) * 3.2
    const ry = 1.2 + mulberry(i * 17 + 7) * 1.7
    const light = mulberry(i * 19 + 9) > 0.66

    speck += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${light ? C.speckLight : C.speckDark}" opacity="${light ? 0.85 : 0.72}"/>`
  }
  out.push(speck)
  out.push(`<rect x="0" y="304" width="860" height="14" fill="${C.laminate}"/>`)
  out.push(`<rect x="-20" y="190" width="900" height="136" rx="15" fill="url(#eb-tape2)"/>`)
  out.push(`<path d="M0 193 H860" stroke="${C.accentDark}" stroke-width="3" opacity=".85"/>`)
  out.push(`<rect x="0" y="202" width="860" height="10" fill="${C.accentHi}" opacity=".55"/>`)
  out.push(`<path d="M0 305 H860" stroke="${C.accentDeep}" stroke-width="1.6" opacity=".3"/>`)
  out.push(`<path d="M0 318 H860" stroke="${C.accentDeep}" stroke-width="3" opacity=".85"/>`)
  out.push(`<rect x="0" y="339" width="860" height="61" fill="url(#eb-shadow)"/>`)
  out.push(`<path d="M0 343 H860" stroke="none"/>`)

  return out.join('')
}
