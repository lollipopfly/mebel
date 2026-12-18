import { clamp01, DOOR, DRILL_CUPS, ease, range } from './kitchenModel'

type P2 = [number, number]
type AV = Record<string, string | number | undefined>

const DEG = Math.PI / 180

export interface Cam {
  w: (x: number, y: number, z: number) => P2
  v: [number, number, number]
}

function makeCam(ox: number, oy: number, yawDeg: number, elevDeg: number, s = 1): Cam {
  const yaw = yawDeg * DEG
  const elev = elevDeg * DEG
  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  const ce = Math.cos(elev)
  const se = Math.sin(elev)
  const w = (x: number, y: number, z: number): P2 => [
    Math.round((ox + (x * cy - y * sy) * s) * 10) / 10,
    Math.round((oy + ((x * sy + y * cy) * se - z * ce) * s) * 10) / 10,
  ]

  return { w, v: [sy * ce, cy * ce, se] }
}

const K = {
  wall: '#f3eee4',
  wallLine: '#e4dccf',
  floor: '#e8dfd1',
  floorLine: '#d5c9b7',
  oak: '#d9b384',
  oakTop: '#e3c096',
  oakSide: '#c39a6a',
  oakEdge: '#8a6a4a',
  oakInner: '#ecdab9',
  grain: '#b98f62',
  grainDark: '#a17950',
  core: '#c9a273',
  coreDark: '#a98358',
  laminate: '#7d6045',
  speck: '#8f6c46',
  speckL: '#e6c8a1',
  stoneTop: '#f1ece2',
  stoneFront: '#ddd6c9',
  stoneSide: '#c6beb0',
  graphite: '#403d38',
  graphTop: '#57534c',
  graphFront: '#3b3934',
  graphSide: '#2c2a26',
  graphDeep: '#22211d',
  ink: '#181714',
  metalTop: '#dad7d0',
  metalFront: '#bfbcb4',
  metalSide: '#a19e97',
  metalLine: '#5d5a54',
  chrome: '#eeece6',
  chromeDark: '#8f8c85',
  accent: '#c8613a',
  accentHi: '#e7926a',
  accentDark: '#96431f',
  accentDeep: '#6f2f16',
  rubber: '#2c2a27',
  green: '#8c8468',
  dark: '#3a332b',
}

function r1(n: number): number {
  return Math.round(n * 10) / 10
}

function attrs(a: AV): string {
  let out = ''

  for (const [k, v] of Object.entries(a)) {
    if (v !== undefined && v !== '')
      out += ` ${k}="${v}"`
  }

  return out
}

function poly(pts: P2[], a: AV): string {
  return `<polygon points="${pts.map(p => `${p[0]},${p[1]}`).join(' ')}"${attrs(a)}/>`
}

function ln(a: P2, b: P2, at: AV): string {
  return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"${attrs(at)}/>`
}

function pl(pts: P2[], at: AV): string {
  return `<polyline points="${pts.map(p => `${p[0]},${p[1]}`).join(' ')}"${attrs({ fill: 'none', ...at })}/>`
}

function dots(pts: P2[], rad: number, fill: string, opacity = 1): string {
  return pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${rad}" fill="${fill}" opacity="${opacity}"/>`).join('')
}

function mul(seed: number): number {
  const t = Math.sin(seed * 127.1 + 311.7) * 43758.5453

  return t - Math.floor(t)
}

function hull(points: P2[]): P2[] {
  const pts = [...points].sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]))
  const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lo: P2[] = []

  for (const p of pts) {
    while (lo.length >= 2 && cross(lo[lo.length - 2]!, lo[lo.length - 1]!, p) <= 0)
      lo.pop()
    lo.push(p)
  }
  const up: P2[] = []

  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i]!

    while (up.length >= 2 && cross(up[up.length - 2]!, up[up.length - 1]!, p) <= 0)
      up.pop()
    up.push(p)
  }
  lo.pop()
  up.pop()

  return [...lo, ...up]
}

function circleY(c: Cam, cx: number, y: number, cz: number, rad: number, n = 30): P2[] {
  const out: P2[] = []

  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2

    out.push(c.w(cx + rad * Math.cos(t), y, cz + rad * Math.sin(t)))
  }

  return out
}

function circleZ(c: Cam, cx: number, cy: number, z: number, rad: number, n = 32): P2[] {
  const out: P2[] = []

  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2

    out.push(c.w(cx + rad * Math.cos(t), cy + rad * Math.sin(t), z))
  }

  return out
}

function circleX(c: Cam, x: number, cy: number, cz: number, rad: number, n = 30): P2[] {
  const out: P2[] = []

  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2

    out.push(c.w(x, cy + rad * Math.cos(t), cz + rad * Math.sin(t)))
  }

  return out
}

interface CylO { body?: string, cap?: string, line?: string, lw?: number, n?: number }

function cylZ(c: Cam, cx: number, cy: number, z0: number, z1: number, rad: number, o: CylO = {}): string {
  const n = o.n ?? 32
  const body = hull([...circleZ(c, cx, cy, z0, rad, n), ...circleZ(c, cx, cy, z1, rad, n)])
  const st = { 'stroke': o.line ?? K.metalLine, 'stroke-width': o.lw ?? 1, 'stroke-linejoin': 'round' }

  return poly(body, { fill: o.body ?? 'url(#kd-drum)', ...st }) + poly(circleZ(c, cx, cy, z1, rad, n), { fill: o.cap ?? K.metalTop, ...st })
}

function cylY(c: Cam, cx: number, y0: number, y1: number, cz: number, rad: number, o: CylO = {}): string {
  const n = o.n ?? 32
  const body = hull([...circleY(c, cx, y0, cz, rad, n), ...circleY(c, cx, y1, cz, rad, n)])
  const st = { 'stroke': o.line ?? K.metalLine, 'stroke-width': o.lw ?? 1, 'stroke-linejoin': 'round' }

  return poly(body, { fill: o.body ?? 'url(#kd-drum)', ...st }) + poly(circleY(c, cx, y1, cz, rad, n), { fill: o.cap ?? K.metalTop, ...st })
}

function cylX(c: Cam, x0: number, x1: number, cy: number, cz: number, rad: number, o: CylO = {}): string {
  const n = o.n ?? 30
  const body = hull([...circleX(c, x0, cy, cz, rad, n), ...circleX(c, x1, cy, cz, rad, n)])
  const st = { 'stroke': o.line ?? K.metalLine, 'stroke-width': o.lw ?? 1, 'stroke-linejoin': 'round' }

  return poly(body, { fill: o.body ?? 'url(#kd-drum)', ...st }) + poly(circleX(c, x1, cy, cz, rad, n), { fill: o.cap ?? K.metalTop, ...st })
}

interface BoxO { top?: string, front?: string, side?: string, line?: string, lw?: number, opacity?: number }

function box(c: Cam, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: BoxO = {}): string {
  const stroke = { 'stroke': o.line ?? K.metalLine, 'stroke-width': o.lw ?? 1, 'stroke-linejoin': 'round', 'opacity': o.opacity }

  return poly([c.w(x1, y0, z0), c.w(x1, y1, z0), c.w(x1, y1, z1), c.w(x1, y0, z1)], { fill: o.side ?? K.metalSide, ...stroke })
    + poly([c.w(x0, y1, z0), c.w(x1, y1, z0), c.w(x1, y1, z1), c.w(x0, y1, z1)], { fill: o.front ?? K.metalFront, ...stroke })
    + poly([c.w(x0, y1, z1), c.w(x1, y1, z1), c.w(x1, y0, z1), c.w(x0, y0, z1)], { fill: o.top ?? K.metalTop, ...stroke })
}

function fY(c: Cam, x0: number, x1: number, z0: number, z1: number, y: number, fill: string, stroke?: string, lw = 1, opacity?: number): string {
  return poly([c.w(x0, y, z0), c.w(x1, y, z0), c.w(x1, y, z1), c.w(x0, y, z1)], { fill, stroke, 'stroke-width': stroke ? lw : undefined, opacity })
}

function fX(c: Cam, x: number, y0: number, y1: number, z0: number, z1: number, fill: string, stroke?: string, lw = 1): string {
  return poly([c.w(x, y0, z0), c.w(x, y1, z0), c.w(x, y1, z1), c.w(x, y0, z1)], { fill, stroke, 'stroke-width': stroke ? lw : undefined })
}

function fZ(c: Cam, x0: number, x1: number, y0: number, y1: number, z: number, fill: string, stroke?: string, lw = 1, opacity?: number): string {
  return poly([c.w(x0, y0, z), c.w(x1, y0, z), c.w(x1, y1, z), c.w(x0, y1, z)], { fill, stroke, 'stroke-width': stroke ? lw : undefined, opacity })
}

function dY(c: Cam, x: number, y: number, z: number, rad: number, fill: string, opacity = 1): string {
  return dots([c.w(x, y, z)], rad, fill, opacity)
}

function kDefs(): string {
  return `<defs>
    <linearGradient id="kd-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f2e9"/><stop offset="1" stop-color="#ece6da"/></linearGradient>
    <linearGradient id="kd-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6dccd"/><stop offset="1" stop-color="#eee6d9"/></linearGradient>
    <linearGradient id="kd-oak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0bb8f"/><stop offset="1" stop-color="#d3ac7c"/></linearGradient>
    <linearGradient id="kd-oak-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0dfc2"/><stop offset="1" stop-color="#e6d0ad"/></linearGradient>
    <linearGradient id="kd-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f0e7"/><stop offset="1" stop-color="#e6e0d4"/></linearGradient>
    <linearGradient id="kd-metal-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d2cfc8"/><stop offset="1" stop-color="#aba8a0"/></linearGradient>
    <linearGradient id="kd-graph-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#48453f"/><stop offset="1" stop-color="#2f2d29"/></linearGradient>
    <linearGradient id="kd-drum" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e8b84"/><stop offset=".3" stop-color="#e0ddd6"/><stop offset=".64" stop-color="#aaa79f"/><stop offset="1" stop-color="#76736c"/></linearGradient>
    <linearGradient id="kd-drum-dark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2824"/><stop offset=".32" stop-color="#625e56"/><stop offset=".66" stop-color="#393732"/><stop offset="1" stop-color="#201f1c"/></linearGradient>
    <linearGradient id="kd-drum-brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6d3c"/><stop offset=".32" stop-color="#e4c98f"/><stop offset=".68" stop-color="#b99659"/><stop offset="1" stop-color="#7a5f33"/></linearGradient>
    <linearGradient id="kd-drum-accent" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#96431f"/><stop offset=".3" stop-color="#e7926a"/><stop offset=".64" stop-color="#c8613a"/><stop offset="1" stop-color="#7c3416"/></linearGradient>
    <linearGradient id="kd-belt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2824"/><stop offset=".4" stop-color="#4a463f"/><stop offset="1" stop-color="#232220"/></linearGradient>
    <linearGradient id="kd-tape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7926a"/><stop offset=".45" stop-color="#c8613a"/><stop offset="1" stop-color="#96431f"/></linearGradient>
    <linearGradient id="kd-wall-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3a2c1d" stop-opacity=".12"/></linearGradient>
    <radialGradient id="kd-halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#5a4b38" stop-opacity=".3"/><stop offset=".6" stop-color="#5a4b38" stop-opacity=".12"/><stop offset="1" stop-color="#5a4b38" stop-opacity="0"/></radialGradient>
    <linearGradient id="kd-cup" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0ede6"/><stop offset=".55" stop-color="#b8b4ab"/><stop offset="1" stop-color="#77746d"/></linearGradient>
    <linearGradient id="kd-hole" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4e3a26"/><stop offset=".55" stop-color="#6f5539"/><stop offset="1" stop-color="#a07c55"/></linearGradient>
    <linearGradient id="kd-shaft" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9e6df"/><stop offset=".5" stop-color="#bdbab2"/><stop offset="1" stop-color="#8a8780"/></linearGradient>
    <radialGradient id="kd-cat" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#e4ad80"/><stop offset=".55" stop-color="#c6845a"/><stop offset="1" stop-color="#9c5e3b"/></radialGradient>
    <radialGradient id="kd-cat-head" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#ecc096"/><stop offset=".6" stop-color="#cf8f63"/><stop offset="1" stop-color="#a86843"/></radialGradient>
  </defs>`
}

function fullSvg(inner: string, viewBox = '0 0 1320 720', extraClass = ''): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" class="block h-full w-full ${extraClass}" aria-hidden="true">${inner}</svg>`
}

// ---------------------------------------------------------------------------
// Kitchen (intro, final, installation)
// ---------------------------------------------------------------------------

const KC = makeCam(140, 455, 22, 16, 1.05)

const DOOR_STARTS = [40, 198, 356, 514, 672, 830]

function sleepingCat(out: string[]): void {
  const g: string[] = []
  const p = KC.w(520, 246, 0)
  const cx = p[0]
  const cy = p[1] - 2

  g.push(`<ellipse cx="${r1(cx + 2)}" cy="${r1(cy + 7)}" rx="45" ry="12" fill="#3a2c1d" opacity=".17"/>`)
  g.push(`<path d="M${r1(cx - 37)} ${r1(cy + 1)} C${r1(cx - 44)} ${r1(cy + 12)} ${r1(cx - 26)} ${r1(cy + 20)} ${r1(cx + 8)} ${r1(cy + 18)} C${r1(cx + 28)} ${r1(cy + 17)} ${r1(cx + 40)} ${r1(cy + 9)} ${r1(cx + 40)} ${r1(cy - 2)}" fill="none" stroke="#a86843" stroke-width="10" stroke-linecap="round"/>`)
  g.push(`<path d="M${r1(cx - 37)} ${r1(cy + 1)} C${r1(cx - 44)} ${r1(cy + 12)} ${r1(cx - 26)} ${r1(cy + 20)} ${r1(cx + 8)} ${r1(cy + 18)} C${r1(cx + 24)} ${r1(cy + 17)} ${r1(cx + 36)} ${r1(cy + 10)} ${r1(cx + 39)} ${r1(cy + 1)}" fill="none" stroke="#d69a70" stroke-width="4" stroke-linecap="round" opacity=".7"/>`)
  g.push(`<ellipse cx="${r1(cx + 33)}" cy="${r1(cy - 1)}" rx="5.5" ry="5" fill="#8f5536"/>`)
  g.push(`<ellipse cx="${r1(cx + 2)}" cy="${r1(cy + 1)}" rx="38" ry="24" fill="url(#kd-cat)" transform="rotate(-5 ${r1(cx + 2)} ${r1(cy + 1)})"/>`)
  for (let i = 0; i < 4; i++) {
    const sx = cx - 8 + i * 11
    const sy = cy - 18 + i * 3.4

    g.push(`<path d="M${r1(sx)} ${r1(sy)} q4 5 1 11" fill="none" stroke="#96583a" stroke-width="3" stroke-linecap="round" opacity=".5"/>`)
  }
  g.push(`<path d="M${r1(cx - 6)} ${r1(cy + 15)} C${r1(cx + 6)} ${r1(cy + 4)} ${r1(cx + 18)} ${r1(cy + 2)} ${r1(cx + 28)} ${r1(cy + 8)}" fill="none" stroke="#96583a" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>`)
  g.push(`<ellipse cx="${r1(cx - 24)}" cy="${r1(cy + 12)}" rx="13" ry="5.5" fill="#eed7b8"/>`)
  g.push(`<path d="M${r1(cx - 30)} ${r1(cy + 12)} v4 M${r1(cx - 24)} ${r1(cy + 13)} v4 M${r1(cx - 18)} ${r1(cy + 12)} v4" stroke="#b9946d" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>`)
  g.push(`<ellipse cx="${r1(cx - 27)}" cy="${r1(cy - 4)}" rx="17" ry="15" fill="url(#kd-cat-head)"/>`)
  g.push(`<path d="M${r1(cx - 41)} ${r1(cy - 13)} L${r1(cx - 37)} ${r1(cy - 27)} L${r1(cx - 27)} ${r1(cy - 17)} Z" fill="#c6845a" stroke="#9c5e3b" stroke-width="1"/>`)
  g.push(`<path d="M${r1(cx - 35.5)} ${r1(cy - 17)} L${r1(cx - 36.5)} ${r1(cy - 23.5)} L${r1(cx - 30.5)} ${r1(cy - 18)} Z" fill="#e8b08d"/>`)
  g.push(`<path d="M${r1(cx - 16)} ${r1(cy - 17)} L${r1(cx - 8)} ${r1(cy - 26)} L${r1(cx - 5)} ${r1(cy - 11)} Z" fill="#c6845a" stroke="#9c5e3b" stroke-width="1"/>`)
  g.push(`<path d="M${r1(cx - 13)} ${r1(cy - 18.5)} L${r1(cx - 9)} ${r1(cy - 23)} L${r1(cx - 7.5)} ${r1(cy - 14)} Z" fill="#e8b08d"/>`)
  g.push(`<ellipse cx="${r1(cx - 33)}" cy="${r1(cy - 1)}" rx="9" ry="7" fill="#f0dcc0" opacity=".85"/>`)
  g.push(`<path d="M${r1(cx - 37)} ${r1(cy - 5)} q3.5 3 7 0" fill="none" stroke="#4a382c" stroke-width="1.8" stroke-linecap="round"/>`)
  g.push(`<path d="M${r1(cx - 27)} ${r1(cy - 5)} q3.5 3 7 0" fill="none" stroke="#4a382c" stroke-width="1.8" stroke-linecap="round"/>`)
  g.push(`<path d="M${r1(cx - 30.5)} ${r1(cy + 0.5)} l-1.6 1.8 l3.2 0 Z" fill="#8a5a4a"/>`)
  g.push(`<path d="M${r1(cx - 33)} ${r1(cy + 3)} q3 2 6 0" fill="none" stroke="#7a5a46" stroke-width="1.2" stroke-linecap="round"/>`)
  g.push(`<path d="M${r1(cx - 27)} ${r1(cy - 1)} l10 -3 M${r1(cx - 27)} ${r1(cy + 1)} l10 1" stroke="#7a5a46" stroke-width="1" stroke-linecap="round" opacity=".6"/>`)
  out.push(`<g transform="translate(${r1(cx)} ${r1(cy)}) scale(1.22) translate(${-r1(cx)} ${-r1(cy)})">${g.join('')}</g>`)
}

function kitchenFloor(out: string[]): void {
  const c = KC

  out.push(`<rect x="0" y="0" width="1320" height="720" fill="url(#kd-wall)"/>`)
  const fl = [c.w(-20, -40, 0), c.w(1280, -40, 0), c.w(1280, 332, 0), c.w(-20, 332, 0)]

  out.push(poly(fl, { fill: 'url(#kd-floor)' }))
  for (const y of [10, 60, 110, 160, 210, 260, 300, 332]) {
    out.push(ln(c.w(0, y, 0.2), c.w(1280, y, 0.2), { 'stroke': K.floorLine, 'stroke-width': 1.2, 'opacity': 0.7 }))
    for (let x = 60 + ((y * 7) % 190); x < 1260; x += 260)
      out.push(ln(c.w(x, y, 0.3), c.w(x, y + 28, 0.3), { 'stroke': K.floorLine, 'stroke-width': 1.1, 'opacity': 0.6 }))
  }
  out.push(poly([c.w(20, 128, 0), c.w(1122, 128, 0), c.w(1150, 196, 0), c.w(0, 196, 0)], { fill: '#3a2c1d', opacity: 0.12 }))
  out.push(poly([c.w(40, 132, 0), c.w(1110, 132, 0), c.w(1124, 160, 0), c.w(26, 160, 0)], { fill: '#3a2c1d', opacity: 0.1 }))
}

function kitchenBacksplash(out: string[]): void {
  const c = KC

  out.push(fY(c, 20, 1140, 306, 374, -39, '#efe9de', '#ded5c6', 1))
  for (let x = 20; x <= 1140; x += 56)
    out.push(ln(c.w(x, -38.6, 306), c.w(x, -38.6, 374), { 'stroke': '#dbd2c2', 'stroke-width': 1.2 }))
  out.push(ln(c.w(20, -38.6, 340), c.w(1140, -38.6, 340), { 'stroke': '#dbd2c2', 'stroke-width': 1.1, 'opacity': 0.8 }))
  out.push(ln(c.w(20, -38.4, 374), c.w(1140, -38.4, 374), { 'stroke': '#cfc6b6', 'stroke-width': 1.6 }))
}

function kitchenShelf(out: string[]): void {
  const c = KC

  out.push(box(c, 320, 770, -38, 6, 372, 385, { top: K.oakTop, front: K.oak, side: K.oakSide, line: K.oakEdge, lw: 1 }))
  for (const x of [368, 720]) {
    out.push(box(c, x - 4, x + 4, -36, 2, 356, 372, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.8 }))
    out.push(dY(c, x, -30, 360, 1.5, K.metalLine))
  }
  out.push(cylZ(c, 396, -16, 385, 420, 16, { body: 'url(#kd-drum)', cap: '#e9e2d6', line: K.metalLine, lw: 1 }))
  out.push(poly(circleZ(c, 396, -16, 420.2, 11, 22), { 'fill': '#d8cfc1', 'stroke': K.metalLine, 'stroke-width': 0.8 }))
  out.push(ln(c.w(388, -16, 400), c.w(388, -16, 414), { 'stroke': '#fff', 'stroke-width': 2.4, 'opacity': 0.45, 'stroke-linecap': 'round' }))
  out.push(cylZ(c, 456, -14, 385, 411, 13, { body: 'url(#kd-drum)', cap: '#d9d0c2', line: K.metalLine, lw: 1 }))
  out.push(cylZ(c, 506, -14, 385, 404, 11, { body: 'url(#kd-drum-brass)', cap: '#e4c98f', line: '#8a6d3c', lw: 1 }))
  out.push(box(c, 660, 698, -30, -4, 385, 419, { top: '#d6c5ae', front: '#c9b69c', side: '#b3a086', line: K.oakEdge, lw: 0.9 }))
  for (let i = 0; i < 4; i++) {
    const bx = 666 + i * 8
    const p1 = c.w(bx, -18, 419)
    const p2 = c.w(bx - 10 + i * 5, -16, 462 + (i % 2) * 14)

    out.push(pl([p1, p2], { 'stroke': '#8a6a4a', 'stroke-width': 2, 'stroke-linecap': 'round' }))
    out.push(`<ellipse cx="${p2[0]}" cy="${p2[1]}" rx="4.5" ry="11" fill="${i % 2 === 0 ? '#b08a5e' : K.accent}" opacity=".85" transform="rotate(${-18 + i * 12} ${p2[0]} ${p2[1]})"/>`)
  }
}

function kitchenCabinet(out: string[]): void {
  const c = KC

  out.push(box(c, 40, 1120, 78, 114, 0, 44, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink }))
  out.push(box(c, 1120, 1136, -22, 120, 0, 44, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink }))
  out.push(fY(c, 40, 1120, 44, 288, 120, '#4d453a', undefined, 1))
  out.push(box(c, 1120, 1136, -22, 120, 44, 288, { top: K.oakTop, front: K.oak, side: K.oakSide, line: K.oakEdge, lw: 1 }))
  out.push(fY(c, 1120.5, 1135.5, 52, 280, 120.4, 'url(#kd-oak)', undefined))
  for (let x = 46; x <= 1110; x += 60)
    out.push(dY(c, x, 120.3, 50, 1.1, '#2a2520', 0.55))
  out.push(ln(c.w(40, 121.4, 44.6), c.w(1120, 121.4, 44.6), { 'stroke': '#2c2822', 'stroke-width': 1.4 }))
}

function grainOnFront(c: Cam, x0: number, x1: number, z0: number, z1: number, y: number, seed: number): string {
  let out = ''
  const count = Math.max(4, Math.round((x1 - x0) / 8.5))

  for (let i = 1; i < count; i++) {
    const fx = x0 + ((x1 - x0) * i) / count + (mul(seed + i * 3.1) - 0.5) * 4
    const jitter = (mul(seed + i * 7.7) - 0.5) * 5
    const top = z1 - 7
    const bot = z0 + 6 + (mul(seed + i * 5.3) > 0.6 ? 14 : 0)

    out += ln(c.w(fx, y, bot), c.w(fx + jitter * 0.4, y, (top + bot) / 2), { 'stroke': K.grain, 'stroke-width': 1.1, 'opacity': 0.42, 'stroke-linecap': 'round' })
    out += ln(c.w(fx + jitter * 0.4, y, (top + bot) / 2), c.w(fx + jitter, y, top), { 'stroke': K.grain, 'stroke-width': 1.1, 'opacity': 0.36, 'stroke-linecap': 'round' })
    if (i % 3 === 0)
      out += ln(c.w(fx + 3, y, z0 + 24), c.w(fx + 3 + jitter * 0.5, y, z1 - 26), { 'stroke': K.grainDark, 'stroke-width': 0.9, 'opacity': 0.22, 'stroke-linecap': 'round' })
  }

  return out
}

function drawDoorFront(out: string[], x0: number, x1: number, z0: number, z1: number, seed: number): void {
  const c = KC
  const y = DOOR.yFront

  out.push(poly([c.w(x0, y - 8, z0), c.w(x0, y, z0), c.w(x0, y, z1), c.w(x0, y - 8, z1)], { 'fill': K.oakSide, 'stroke': K.oakEdge, 'stroke-width': 0.9 }))
  out.push(poly([c.w(x0, y - 8, z1), c.w(x1, y - 8, z1), c.w(x1, y, z1), c.w(x0, y, z1)], { 'fill': K.oakTop, 'stroke': K.oakEdge, 'stroke-width': 0.9 }))
  out.push(poly([c.w(x1, y - 8, z0), c.w(x1, y, z0), c.w(x1, y, z1), c.w(x1, y - 8, z1)], { 'fill': K.oakSide, 'stroke': K.oakEdge, 'stroke-width': 0.9 }))
  out.push(poly([c.w(x0, y, z0), c.w(x1, y, z0), c.w(x1, y, z1), c.w(x0, y, z1)], { 'fill': 'url(#kd-oak)', 'stroke': K.oakEdge, 'stroke-width': 1.1 }))
  out.push(grainOnFront(c, x0, x1, z0, z1, y + 0.2, seed))
  out.push(ln(c.w(x0 + 4, y + 0.4, z1 - 4), c.w(x1 - 4, y + 0.4, z1 - 4), { 'stroke': '#f0d5af', 'stroke-width': 1.3, 'opacity': 0.55, 'stroke-linecap': 'round' }))
  out.push(ln(c.w(x0 + 4, y + 0.4, z0 + 4.5), c.w(x1 - 4, y + 0.4, z0 + 4.5), { 'stroke': K.oakEdge, 'stroke-width': 1, 'opacity': 0.35 }))
  const hx = x1 - 22

  out.push(box(c, hx - 3, hx + 3, y, y + 7, 200, 240, { top: K.metalTop, front: '#5b5145', side: '#3d362d', line: K.graphDeep, lw: 0.8 }))
  out.push(ln(c.w(hx - 1.2, y + 7.2, 203), c.w(hx - 1.2, y + 7.2, 237), { 'stroke': K.accentHi, 'stroke-width': 1.4, 'opacity': 0.55, 'stroke-linecap': 'round' }))
  out.push(box(c, hx - 5, hx + 5, y, y + 5, 224, 228, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.7 }))
  out.push(dY(c, hx + 3.2, y + 7.3, 238, 0.9, K.graphDeep), dY(c, hx + 3.2, y + 7.3, 202, 0.9, K.graphDeep))
}

function kitchenInterior(out: string[]): void {
  const c = KC
  const x0 = DOOR.x0
  const x1 = DOOR.x1

  out.push(fY(c, x0 + 1, x1 - 1, 46, 286, 30, '#cbb9a0'))
  out.push(fX(c, x0 + 1.2, 30, 120, 46, 286, '#bfab90'))
  out.push(fZ(c, x0 + 1, x1 - 1, 30, 120, 46.2, '#b6a186'))
  out.push(box(c, x0 + 3, x1 - 3, 40, 112, 176, 182, { top: K.oakTop, front: K.oak, side: K.oakSide, line: K.oakEdge, lw: 0.8 }))
  out.push(cylZ(c, 252, 84, 182, 194, 15, { body: 'url(#kd-drum)', cap: '#e7dfd2', line: K.metalLine, lw: 0.8, n: 22 }))
  out.push(cylZ(c, 292, 78, 182, 190, 12, { body: 'url(#kd-drum)', cap: '#dcd3c5', line: K.metalLine, lw: 0.8, n: 22 }))
  out.push(cylZ(c, 320, 86, 46.5, 90, 11, { body: 'url(#kd-drum-brass)', cap: '#e4c98f', line: '#8a6d3c', lw: 0.8, n: 20 }))
  out.push(box(c, 256, 300, 52, 96, 46.5, 68, { top: '#d8c8b2', front: '#cbb9a1', side: '#b6a389', line: K.oakEdge, lw: 0.7 }))
  out.push(ln(c.w(x0 + 1.4, 30.5, 286), c.w(x0 + 1.4, 120, 286), { 'stroke': '#8a7a66', 'stroke-width': 1.1 }))
}

function rotDoorPoint(theta: number, u: number, v: number, z: number): [number, number, number] {
  const t = theta * DEG
  const hx = DOOR.x0
  const hy = DOOR.yFront

  return [hx + u * Math.cos(t) - v * Math.sin(t), hy + u * Math.sin(t) + v * Math.cos(t), z]
}

function hingeZ(): [number, number] {
  return [118, 232]
}

function kitchenHinges(out: string[], theta: number, detail: boolean): void {
  const c = KC

  for (const hz of hingeZ()) {
    out.push(box(c, DOOR.x0 + 1.5, DOOR.x0 + 5, 52, 112, hz - 24, hz + 24, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.8 }))
    out.push(dY(c, DOOR.x0 + 5.2, 62, hz + 16, 1.6, K.metalLine), dY(c, DOOR.x0 + 5.2, 62, hz - 16, 1.6, K.metalLine), dY(c, DOOR.x0 + 5.2, 102, hz, 1.6, K.metalLine))
    const a = c.w(DOOR.x0 + 6, 84, hz)
    const bP = rotDoorPoint(theta, 24, -8.5, hz)
    const b = c.w(bP[0], bP[1], bP[2] - 2)
    const b2 = c.w(bP[0], bP[1], bP[2] + 2)

    out.push(poly([a, b, b2], { 'fill': 'url(#kd-drum)', 'stroke': K.metalLine, 'stroke-width': 1 }))
    const piv = c.w(DOOR.x0 + 1, DOOR.yFront, hz)

    out.push(poly(circleY(c, DOOR.x0 + 1, DOOR.yFront, hz, 6.5, 18), { 'fill': 'url(#kd-drum-dark)', 'stroke': K.metalLine, 'stroke-width': 0.9 }))
    out.push(dots([piv], detail ? 1.4 : 1, K.metalLine))
    out.push(poly(rotInnerCircle(theta, 24, -8.4, hz, 14, 20), { 'fill': '#b99467', 'stroke': K.oakEdge, 'stroke-width': 1 }))
    out.push(poly(rotInnerCircle(theta, 24, -8.7, hz, 8, 16), { 'fill': '#8a6b45', 'stroke': K.metalLine, 'stroke-width': 0.8 }))
  }
}

function rotInnerCircle(theta: number, u0: number, v: number, hz: number, r: number, n = 20): P2[] {
  const pts: P2[] = []

  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2
    const p = rotDoorPoint(theta, u0 + r * Math.cos(t), v, hz + r * Math.sin(t))

    pts.push(KC.w(p[0], p[1], p[2]))
  }

  return pts
}

function kitchenOpenDoor(out: string[], theta: number, hinges: boolean): void {
  const c = KC
  const W = DOOR.w
  const T = DOOR.t
  const z0 = DOOR.z0
  const z1 = DOOR.z1
  const th = theta * DEG
  const P = (u: number, v: number, z: number): P2 => {
    const p = rotDoorPoint(theta, u, v, z)

    return c.w(p[0], p[1], p[2])
  }
  const Wp = (u: number, v: number, z: number): [number, number, number] => rotDoorPoint(theta, u, v, z)

  interface Face { pts: P2[], fill: string, stroke: string, n: [number, number, number], ctr: [number, number, number], grain?: 'oak' | 'inner' | 'edge' }
  const faces: Face[] = [
    { pts: [P(0, 0, z0), P(W, 0, z0), P(W, 0, z1), P(0, 0, z1)], fill: 'url(#kd-oak)', stroke: K.oakEdge, n: [-Math.sin(th), Math.cos(th), 0], ctr: Wp(W / 2, 0, (z0 + z1) / 2), grain: 'oak' },
    { pts: [P(0, -T, z0), P(W, -T, z0), P(W, -T, z1), P(0, -T, z1)], fill: 'url(#kd-oak-in)', stroke: K.oakEdge, n: [Math.sin(th), -Math.cos(th), 0], ctr: Wp(W / 2, -T, (z0 + z1) / 2), grain: 'inner' },
    { pts: [P(W, 0, z0), P(W, -T, z0), P(W, -T, z1), P(W, 0, z1)], fill: K.oak, stroke: K.oakEdge, n: [Math.cos(th), Math.sin(th), 0], ctr: Wp(W, -T / 2, (z0 + z1) / 2), grain: 'edge' },
    { pts: [P(0, 0, z1), P(W, 0, z1), P(W, -T, z1), P(0, -T, z1)], fill: K.oakTop, stroke: K.oakEdge, n: [0, 0, 1], ctr: Wp(W / 2, -T / 2, z1), grain: 'edge' },
  ]
  const vis = faces.filter(f => f.n[0] * c.v[0] + f.n[1] * c.v[1] + f.n[2] * c.v[2] > 0.02)

  vis.sort((a, b) => (a.ctr[0] * c.v[0] + a.ctr[1] * c.v[1] + a.ctr[2] * c.v[2]) - (b.ctr[0] * c.v[0] + b.ctr[1] * c.v[1] + b.ctr[2] * c.v[2]))
  const innerVisible = vis.some(f => f.grain === 'inner')
  const outerVisible = vis.some(f => f.grain === 'oak')

  for (const f of vis) {
    out.push(poly(f.pts, { 'fill': f.fill, 'stroke': f.stroke, 'stroke-width': 1.1, 'stroke-linejoin': 'round' }))
    if (f.grain === 'oak' || f.grain === 'inner') {
      const v = f.grain === 'inner' ? -T : 0

      for (let i = 1; i < 13; i++) {
        const u = (W * i) / 13 + (mul(i * 4.3) - 0.5) * 5
        const u2 = u + (mul(i * 2.1) - 0.5) * 5

        out.push(ln(P(u, v, z0 + 7), P(u2, v, z1 - 7), { 'stroke': f.grain === 'inner' ? '#c8b089' : K.grain, 'stroke-width': 1.1, 'opacity': f.grain === 'inner' ? 0.4 : 0.42, 'stroke-linecap': 'round' }))
      }
      if (f.grain === 'oak') {
        out.push(ln(P(W - 25, 0.2, 200), P(W - 25, 0.2, 240), { 'stroke': '#3d362d', 'stroke-width': 5, 'stroke-linecap': 'round' }))
        out.push(ln(P(W - 25, 0.2, 200), P(W - 25, 0.2, 240), { 'stroke': K.accentHi, 'stroke-width': 1.2, 'opacity': 0.4, 'stroke-linecap': 'round' }))
      }
    }
    if (f.grain === 'edge') {
      out.push(ln(P(W, -T / 2, z1 - 0.4), P(0, -T / 2, z1 - 0.4), { 'stroke': '#f4dcba', 'stroke-width': 1.2, 'opacity': 0.55 }))
      out.push(ln(P(W + 0.1, 0, z0 + 5), P(W + 0.1, 0, z1 - 5), { 'stroke': K.coreDark, 'stroke-width': 1, 'opacity': 0.55 }))
    }
  }
  if (innerVisible && hinges) {
    for (const hz of hingeZ()) {
      out.push(poly(rotInnerCircle(theta, 24, -T - 0.4, hz, 15, 22), { 'fill': '#b08a5b', 'stroke': K.oakEdge, 'stroke-width': 1.1 }))
      out.push(poly(rotInnerCircle(theta, 24, -T - 0.7, hz, 9, 18), { 'fill': '#8a6b45', 'stroke': K.metalLine, 'stroke-width': 0.8 }))
      const c0 = Wp(24, -T - 0.9, hz)

      out.push(dots([c.w(c0[0], c0[1], c0[2])], 1.6, K.metalLine))
    }
  }
  if (outerVisible) {
    out.push(ln(P(0, 0.2, z0 + 4), P(W, 0.2, z0 + 4), { 'stroke': K.oakEdge, 'stroke-width': 1, 'opacity': 0.35 }))
  }
}

function kitchenContour(out: string[], t: number, pulse = 0): void {
  const c = KC
  const x0 = DOOR.x0 - 5
  const x1 = DOOR.x1 + 5
  const z0 = DOOR.z0 - 5
  const z1 = DOOR.z1 + 5
  const y = DOOR.yFront + 2
  const pts = [c.w(x0, y, z0), c.w(x1, y, z0), c.w(x1, y, z1), c.w(x0, y, z1)]
  const off = r1(100 * (1 - clamp01(t)))

  out.push(poly(pts, { 'fill': 'none', 'stroke': K.accent, 'stroke-width': 9 + pulse * 4, 'opacity': 0.14 * clamp01(t) + pulse * 0.08, 'stroke-linejoin': 'round' }))
  out.push(poly(pts, { 'fill': 'none', 'stroke': K.accent, 'stroke-width': 3.4, 'stroke-linejoin': 'round', 'pathLength': 100, 'stroke-dasharray': 100, 'stroke-dashoffset': off, 'stroke-linecap': 'round' }))
}

export interface KitchenOpts {
  contour: number
  doorOpen: number
  highlight: boolean
  hinges?: boolean
  hingeDetail?: boolean
  contourPulse?: number
}

export function kitchenSvg(o: KitchenOpts): string {
  const c = KC
  const out: string[] = [kDefs()]

  kitchenFloor(out)
  sleepingCat(out)
  kitchenBacksplash(out)
  kitchenShelf(out)
  kitchenCabinet(out)
  const open = o.doorOpen > 1.5

  if (open)
    kitchenInterior(out)
  for (let i = 0; i < DOOR_STARTS.length; i++) {
    if (i === 1)
      continue
    const x0 = DOOR_STARTS[i]!

    drawDoorFront(out, x0, x0 + 150, DOOR.z0, DOOR.z1, i * 17 + 3)
  }
  const dx0 = 988
  const dx1 = 1120

  for (const [z0, z1, seed] of [[46, 121, 41], [127, 202, 47], [208, 283, 53]] as [number, number, number][]) {
    out.push(poly([c.w(dx0, 121, z0), c.w(dx1, 121, z0), c.w(dx1, 121, z1), c.w(dx0, 121, z1)], { fill: '#234', opacity: 0 }))
    out.push(poly([c.w(dx0, DOOR.yFront - 8, z0), c.w(dx0, DOOR.yFront, z0), c.w(dx0, DOOR.yFront, z1), c.w(dx0, DOOR.yFront - 8, z1)], { 'fill': K.oakSide, 'stroke': K.oakEdge, 'stroke-width': 0.9 }))
    out.push(poly([c.w(dx0, DOOR.yFront - 8, z1), c.w(dx1, DOOR.yFront - 8, z1), c.w(dx1, DOOR.yFront, z1), c.w(dx0, DOOR.yFront, z1)], { 'fill': K.oakTop, 'stroke': K.oakEdge, 'stroke-width': 0.9 }))
    out.push(poly([c.w(dx0, DOOR.yFront, z0), c.w(dx1, DOOR.yFront, z0), c.w(dx1, DOOR.yFront, z1), c.w(dx0, DOOR.yFront, z1)], { 'fill': 'url(#kd-oak)', 'stroke': K.oakEdge, 'stroke-width': 1.1 }))
    for (let j = 1; j < 10; j++) {
      const yy = z0 + ((z1 - z0) * j) / 10 + (mul(seed + j) - 0.5) * 3

      out.push(ln(c.w(dx0 + 8, DOOR.yFront + 0.2, yy), c.w(dx1 - 8 - mul(seed + j * 3) * 18, DOOR.yFront + 0.2, yy + (mul(seed + j * 5) - 0.5) * 3), { 'stroke': K.grain, 'stroke-width': 1, 'opacity': 0.36, 'stroke-linecap': 'round' }))
    }
    const mid = (z0 + z1) / 2

    out.push(box(c, dx0 + 44, dx1 - 44, DOOR.yFront, DOOR.yFront + 7, mid - 3, mid + 3, { top: K.metalTop, front: '#5b5145', side: '#3d362d', line: K.graphDeep, lw: 0.8 }))
  }
  if (open) {
    if (o.hinges !== false)
      kitchenHinges(out, o.doorOpen, !!o.hingeDetail)
    kitchenOpenDoor(out, o.doorOpen, o.hinges !== false)
  }
  else {
    drawDoorFront(out, DOOR.x0, DOOR.x1, DOOR.z0, DOOR.z1, 21)
  }
  out.push(box(c, 24, 1140, -30, 136, 288, 306, { top: 'url(#kd-stone)', front: K.stoneFront, side: K.stoneSide, line: '#8f8778', lw: 1 }))
  out.push(ln(c.w(24, 136.4, 304.4), c.w(1140, 136.4, 304.4), { 'stroke': '#fbf8f0', 'stroke-width': 1.6 }))
  out.push(ln(c.w(24, 136.4, 290.4), c.w(1140, 136.4, 290.4), { 'stroke': '#a9a091', 'stroke-width': 1.2, 'opacity': 0.7 }))
  for (let i = 0; i < 26; i++) {
    const sx = 50 + mul(i * 3.3) * 1040
    const sz = 292 + mul(i * 5.1) * 11

    out.push(dY(c, sx, 136.4, sz, 0.8 + mul(i * 7.7), '#a49a89', 0.5))
  }
  out.push(fZ(c, 700, 870, -6, 62, 306.3, '#e9e3d8', '#b9b1a3', 1.2))
  out.push(pl([c.w(722, 8, 306.5), c.w(848, 8, 306.5)], { 'stroke': '#c3bbac', 'stroke-width': 1.2 }))
  out.push(pl([c.w(800, -18, 306.5), c.w(800, -18, 370), c.w(800, 30, 366), c.w(800, 44, 356)], { 'stroke': '#7d7a73', 'stroke-width': 8.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }))
  out.push(pl([c.w(800, -18, 306.5), c.w(800, -18, 370), c.w(800, 30, 366), c.w(800, 44, 356)], { 'stroke': K.chrome, 'stroke-width': 5.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }))
  out.push(cylZ(c, 800, -18, 306, 320, 8, { body: 'url(#kd-drum)', cap: K.metalTop, line: K.metalLine, lw: 0.9, n: 22 }))
  out.push(cylZ(c, 905, 44, 306, 318, 28, { body: 'url(#kd-drum)', cap: '#e9e1d4', line: K.metalLine, lw: 1, n: 28 }))
  out.push(poly(circleZ(c, 905, 44, 318.2, 21, 24), { 'fill': '#d2c7b7', 'stroke': K.metalLine, 'stroke-width': 0.8 }))
  out.push(ln(c.w(892, 44, 312), c.w(892, 44, 318), { 'stroke': '#fff', 'stroke-width': 2.6, 'opacity': 0.4, 'stroke-linecap': 'round' }))
  out.push(box(c, 392, 400, -28, -14, 306, 372, { top: K.oakTop, front: K.oak, side: K.oakSide, line: K.oakEdge, lw: 0.9 }))
  out.push(poly(circleX(c, 400, -21, 352, 5, 16), { 'fill': '#b9aa94', 'stroke': K.oakEdge, 'stroke-width': 0.8 }))
  if (o.highlight && !open)
    kitchenContour(out, o.contour, o.contourPulse ?? 0)
  if (o.highlight && open) {
    if (o.contour > 0)
      kitchenContour(out, o.contour, o.contourPulse ?? 0)
  }

  return out.join('')
}

export function kitchenFullSvg(o: KitchenOpts, camTransform?: string): string {
  const inner = kitchenSvg(o)

  if (camTransform)
    return fullSvg(`${kDefs()}<g transform="${camTransform}">${inner.replace(kDefs(), '')}</g>`)

  return fullSvg(inner)
}

// ---------------------------------------------------------------------------
// Hotspot anchors for HTML overlays (percent of 1320 x 720 viewBox)
// ---------------------------------------------------------------------------

export function pct(x: number, y: number): { left: number, top: number } {
  return { left: r1((x / 1320) * 1000) / 10, top: r1((y / 720) * 1000) / 10 }
}

export function kitchenAnchors(openAngle = 78): {
  callout: { left: number, top: number }
  door: { left: number, top: number }
  edgePoint: { left: number, top: number }
  hingePoint: { left: number, top: number }
} {
  const c = KC
  const doorTop = c.w(DOOR.x1 - 12, DOOR.yFront, DOOR.z1 - 14)
  const doorMid = c.w((DOOR.x0 + DOOR.x1) / 2, DOOR.yFront, DOOR.z0 + 150)
  const eP = rotDoorPoint(openAngle, DOOR.w - 30, -DOOR.t, DOOR.z0 + 34)
  const hP = rotDoorPoint(openAngle, 34, -DOOR.t, DOOR.z0 + 150)

  return {
    callout: pct(doorTop[0] + 20, doorTop[1] - 6),
    door: pct(doorMid[0], doorMid[1]),
    edgePoint: pct(c.w(eP[0], eP[1], eP[2])[0], c.w(eP[0], eP[1], eP[2])[1]),
    hingePoint: pct(c.w(hP[0], hP[1], hP[2])[0], c.w(hP[0], hP[1], hP[2])[1]),
  }
}

// ---------------------------------------------------------------------------
// Workshop overview
// ---------------------------------------------------------------------------

const WC = makeCam(328, 332, 20, 24, 0.56)

function movedCam(c: Cam, tx: number, ty: number): Cam {
  return { w: (x, y, z) => c.w(x + tx, y + ty, z), v: c.v }
}

function turnedCam(c: Cam, ox: number, oy: number): Cam {
  return { w: (x, y, z) => c.w(ox + y, oy + x, z), v: c.v }
}

export interface WorkshopOpts {
  trolleyX: number
  trolleyY: number
  showBlank: boolean
  pulse: number
  activeStation: number
}

export const WS_STATIONS_POS: [number, number][] = [[335, 1200], [335, 200], [520, 335], [950, 335]]
export const WS_PARK: [number, number] = [520, 335]

export function wsTransferPos(from: number, to: number, k: number): [number, number] {
  const a = WS_STATIONS_POS[from] ?? WS_STATIONS_POS[0]!
  const b = WS_STATIONS_POS[to] ?? WS_STATIONS_POS[1]!

  if (from === 1 && to === 2) {
    const corner: [number, number] = [335, 335]
    const l1 = Math.abs(corner[1] - a[1])
    const l2 = Math.abs(b[0] - corner[0])
    const t = k * (l1 + l2)

    if (t <= l1) {
      const f = l1 > 0 ? t / l1 : 1

      return [a[0], a[1] + (corner[1] - a[1]) * f]
    }
    const f = l2 > 0 ? (t - l1) / l2 : 1

    return [corner[0] + (b[0] - corner[0]) * f, corner[1]]
  }

  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
}

export const WORKSHOP_ANCHORS: { left: number, top: number }[] = [
  [125, 1130, 190],
  [138, 220, 215],
  [520, 150, 240],
  [948, 155, 195],
].map((pt) => {
  const p = WC.w(pt[0]!, pt[1]!, pt[2]!)

  return pct(p[0], p[1] - 26)
})

function worker(out: string[], x: number, y: number, facing: number, scale = 1): void {
  const p = WC.w(x, y, 0)
  const sx = p[0]
  const sy = p[1]
  const h = 96 * scale

  out.push(`<ellipse cx="${sx}" cy="${sy + 2}" rx="${26 * scale}" ry="${8 * scale}" fill="#3a2c1d" opacity=".18"/>`)
  out.push(`<rect x="${sx - 9 * scale}" y="${sy - h * 0.48}" width="${7 * scale}" height="${h * 0.48}" rx="${3 * scale}" fill="#3b3a37"/>`)
  out.push(`<rect x="${sx + 2 * scale}" y="${sy - h * 0.48}" width="${7 * scale}" height="${h * 0.48}" rx="${3 * scale}" fill="#2f2e2b"/>`)
  out.push(`<rect x="${sx - 13 * scale}" y="${sy - h * 0.82}" width="${26 * scale}" height="${h * 0.4}" rx="${9 * scale}" fill="#b9b4aa"/>`)
  out.push(`<rect x="${sx - 13 * scale}" y="${sy - h * 0.82}" width="${5 * scale}" height="${h * 0.34}" rx="${2.5 * scale}" fill="${K.accent}" opacity=".85"/>`)
  out.push(`<rect x="${sx + (facing > 0 ? 9 : -21) * scale}" y="${sy - h * 0.78}" width="${15 * scale}" height="${7 * scale}" rx="${3.5 * scale}" fill="#c4bfb5"/>`)
  out.push(`<circle cx="${sx}" cy="${sy - h * 0.9}" r="${9.5 * scale}" fill="#d7b393"/>`)
  out.push(`<path d="M${sx - 9.5 * scale} ${sy - h * 0.92} a${9.5 * scale} ${9.5 * scale} 0 0 1 ${19 * scale} 0 z" fill="#3d342c"/>`)
}

function stackSheets(out: string[], c: Cam, x0: number, x1: number, y0: number, y1: number, count: number, z0: number): void {
  for (let i = 0; i < count; i++) {
    const z = z0 + i * 5.4

    out.push(box(c, x0 + i * 0.6, x1 - i * 0.8, y0 + i * 0.4, y1 - i * 0.5, z, z + 5, { top: i === count - 1 ? '#efe5d3' : '#e6d8c0', front: K.oakSide, side: K.coreDark, line: K.oakEdge, lw: 0.7 }))
  }
  out.push(ln(c.w(x0 + 8, y1 - 10, z0 + count * 5.4 + 0.3), c.w(x1 - 24, y1 - 10, z0 + count * 5.4 + 0.3), { 'stroke': K.oakEdge, 'stroke-width': 1, 'opacity': 0.4 }))
}

function drawSaw(out: string[], c: Cam, pulse: number, showBlank: boolean): void {
  out.push(box(c, 10, 350, 24, 206, 0, 56, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
  for (const x of [28, 160, 322])
    out.push(fY(c, x, x + 22, 12, 44, 206.4, '#2c2a26', '#454039', 0.8), dots([c.w(x + 8, 206.6, 28), c.w(x + 15, 206.6, 28)], 1.4, K.metalSide))
  out.push(box(c, 0, 360, 6, 230, 56, 78, { top: 'url(#kd-metal-v)', front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 1 }))
  for (let x = 40; x <= 340; x += 22)
    out.push(ln(c.w(x, 224, 78.4), c.w(x, 230, 78.4), { 'stroke': K.metalLine, 'stroke-width': x % 110 === 40 ? 1.5 : 1 }))
  out.push(box(c, 52, 328, 34, 202, 78, 90, { top: '#e9d9bf', front: K.oakSide, side: K.coreDark, line: K.oakEdge, lw: 0.9 }))
  for (let i = 1; i < 11; i++)
    out.push(ln(c.w(62 + i * 24, 38, 90.3), c.w(62 + i * 24, 198, 90.3), { 'stroke': K.grain, 'stroke-width': 1, 'opacity': 0.4 }))
  const hl = [c.w(208, 58, 90.6), c.w(266, 58, 90.6), c.w(266, 146, 90.6), c.w(208, 146, 90.6)]

  out.push(poly(hl, { fill: K.accent, opacity: 0.12 + pulse * 0.08 }))
  out.push(poly(hl, { 'fill': 'none', 'stroke': K.accent, 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'opacity': showBlank ? 1 : 0.55 }))
  out.push(box(c, 198, 222, 0, 230, 120, 138, { top: K.graphTop, front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 1 }))
  out.push(box(c, 202, 218, 0, 14, 78, 120, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.8 }))
  out.push(box(c, 202, 218, 216, 230, 78, 120, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.8 }))
  out.push(box(c, 178, 242, 72, 128, 100, 122, { top: K.metalTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 0.8 }))
  out.push(cylY(c, 206, 62, 66, 94, 18, { body: 'url(#kd-drum)', cap: K.metalTop, line: K.metalLine, lw: 0.9, n: 22 }))
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2

    out.push(dots([c.w(66.3, 206 + 15 * Math.cos(a), 94 + 15 * Math.sin(a))], 0.8, K.metalLine))
  }
  out.push(box(c, 184, 236, 84, 118, 138, 166, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.8 }))
  out.push(dots([c.w(214, 202.5, 150)], 2, K.accent))
  out.push(box(c, 356, 404, 34, 198, 56, 72, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.9 }))
  out.push(box(c, 10, 350, 10, 206, 56, 78, { top: 'none', front: 'none', side: 'none', line: 'none' }))
}

function drawEdge(out: string[], c: Cam): void {
  for (const x of [18, 200, 398]) {
    out.push(box(c, x, x + 16, 24, 44, 0, 32, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 0.8 }))
    out.push(box(c, x, x + 16, 126, 146, 0, 32, { top: K.graphTop, front: K.graphSide, side: K.graphSide, line: K.ink, lw: 0.8 }))
  }
  out.push(box(c, 0, 430, 10, 160, 28, 54, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
  out.push(box(c, 0, 430, 6, 164, 54, 138, { top: K.graphTop, front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 1 }))
  out.push(fY(c, 16, 414, 76, 116, 164.5, '#2b2a26', '#57534c', 0.9))
  out.push(pl([c.w(34, 164.8, 100), c.w(120, 164.8, 108), c.w(220, 164.8, 96), c.w(310, 164.8, 96), c.w(392, 164.8, 106)], { 'stroke': K.accent, 'stroke-width': 3.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }))
  for (const [x, z] of [[56, 100], [142, 106], [252, 96], [340, 97]] as [number, number][])
    out.push(cylY(c, x, 158, 166, z, 6.5, { body: 'url(#kd-drum)', cap: K.metalTop, line: K.metalLine, lw: 0.7, n: 14 }))
  out.push(box(c, 16, 76, 130, 156, 60, 132, { top: '#3a3833', front: K.graphFront, side: K.graphSide, line: K.ink, lw: 0.8 }))
  out.push(dots([c.w(46, 156.3, 90)], 2.2, K.accent), dots([c.w(46, 156.3, 78)], 1.8, '#6a655c'))
  out.push(box(c, 0, 430, 0, 170, 138, 152, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
  out.push(cylZ(c, 72, 84, 152, 182, 26, { body: 'url(#kd-drum-accent)', cap: '#e07a4f', line: K.accentDeep, lw: 1.1, n: 26 }))
  out.push(poly(circleZ(c, 72, 84, 182.4, 11, 16), { 'fill': K.graphDeep, 'stroke': K.accentDeep, 'stroke-width': 0.9 }))
  out.push(poly(circleZ(c, 72, 84, 182.5, 4, 12), { 'fill': K.metalFront, 'stroke': K.metalLine, 'stroke-width': 0.7 }))
  out.push(cylZ(c, 122, 84, 152, 168, 8, { body: 'url(#kd-drum)', cap: K.metalTop, line: K.metalLine, lw: 0.8, n: 16 }))
  out.push(cylZ(c, 158, 84, 152, 165, 8, { body: 'url(#kd-drum)', cap: K.metalTop, line: K.metalLine, lw: 0.8, n: 16 }))
  for (const x of [212, 262, 312, 352, 396])
    out.push(cylZ(c, x, 100, 152, 164, 8, { body: 'url(#kd-drum)', cap: K.metalTop, line: K.metalLine, lw: 0.8, n: 14 }))
}

function drawDrill(out: string[], c: Cam): void {
  out.push(box(c, 14, 326, 14, 214, 0, 50, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
  out.push(box(c, 0, 340, 0, 230, 50, 70, { top: 'url(#kd-metal-v)', front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
  for (const py of [64, 122, 168]) {
    out.push(box(c, 22, 318, py - 7, py + 7, 70, 80, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.7 }))
    out.push(dots([c.w(44, py + 0.2, 75), c.w(296, py + 0.2, 75)], 1.4, K.metalLine))
  }
  out.push(box(c, 84, 252, 46, 190, 80, 90, { top: 'url(#kd-oak-in)', front: K.accent, side: K.accentDark, line: K.oakEdge, lw: 0.9 }))
  for (let i = 1; i < 7; i++)
    out.push(ln(c.w(94 + i * 22, 50, 90.3), c.w(94 + i * 22, 186, 90.3), { 'stroke': '#cbb28b', 'stroke-width': 0.9, 'opacity': 0.45 }))
  out.push(poly(circleZ(c, 206, 94, 90.5, 5, 12), { 'fill': '#5a452f', 'stroke': K.oakEdge, 'stroke-width': 0.7 }))
  out.push(poly(circleZ(c, 206, 158, 90.5, 5, 12), { 'fill': '#5a452f', 'stroke': K.oakEdge, 'stroke-width': 0.7 }))
  out.push(box(c, 88, 112, 42, 64, 70, 98, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.8 }))
  out.push(box(c, 8, 36, 40, 104, 50, 214, { top: K.graphTop, front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 0.9 }))
  out.push(box(c, 304, 332, 40, 104, 50, 214, { top: K.graphTop, front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 0.9 }))
  out.push(box(c, 0, 340, 32, 108, 206, 234, { top: K.graphTop, front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 1 }))
  out.push(box(c, 132, 206, 50, 120, 162, 204, { top: K.graphTop, front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 0.9 }))
  out.push(ln(c.w(142, 120.4, 192), c.w(196, 120.4, 192), { 'stroke': K.metalSide, 'stroke-width': 1.6 }))
  out.push(dots([c.w(140, 120.6, 172)], 2, K.accent))
  out.push(cylZ(c, 169, 88, 138, 162, 11, { body: 'url(#kd-drum-dark)', cap: K.graphTop, line: K.ink, lw: 0.8, n: 18 }))
  out.push(cylZ(c, 169, 88, 116, 138, 4.5, { body: 'url(#kd-drum)', cap: K.metalTop, line: K.metalLine, lw: 0.7, n: 14 }))
  out.push(box(c, 176, 242, 84, 124, 234, 254, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.8 }))
  out.push(pl([c.w(180, 80, 254), c.w(200, 74, 290), c.w(226, 62, 330)], { 'stroke': K.metalLine, 'stroke-width': 13, 'stroke-linejoin': 'round' }))
  out.push(pl([c.w(180, 80, 254), c.w(200, 74, 290), c.w(226, 62, 330)], { 'stroke': K.metalFront, 'stroke-width': 9, 'stroke-linejoin': 'round' }))
}

function drawAssembly(out: string[], c: Cam): void {
  for (const [lx, ly] of [[6, 6], [306, 6], [6, 206], [306, 206]] as [number, number][])
    out.push(box(c, lx, lx + 16, ly, ly + 16, 0, 74, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 0.8 }))
  out.push(box(c, 0, 330, 0, 230, 74, 88, { top: 'url(#kd-metal-v)', front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 1 }))
  out.push(box(c, 26, 168, 34, 162, 88, 170, { top: K.graphTop, front: '#3a332b', side: K.oakSide, line: K.ink, lw: 0.9 }))
  out.push(fY(c, 38, 156, 100, 160, 162.2, '#2f2c27', undefined))
  out.push(ln(c.w(38, 162.4, 130), c.w(156, 162.4, 130), { 'stroke': '#5d584f', 'stroke-width': 1.4 }))
  out.push(fY(c, 26, 38, 88, 170, 162.4, K.oak, K.oakEdge, 0.8), fY(c, 156, 168, 88, 170, 162.4, K.oak, K.oakEdge, 0.8))
  out.push(box(c, 196, 286, 40, 178, 88, 95, { top: 'url(#kd-oak)', front: K.oakSide, side: K.accentDark, line: K.oakEdge, lw: 0.9 }))
  for (let i = 1; i < 8; i++)
    out.push(ln(c.w(204 + i * 10, 44, 95.3), c.w(204 + i * 10, 174, 95.3), { 'stroke': K.grain, 'stroke-width': 0.9, 'opacity': 0.4 }))
  out.push(ln(c.w(286.3, 42, 93), c.w(286.3, 176, 93), { 'stroke': K.accent, 'stroke-width': 2.2 }))
  out.push(box(c, 46, 104, 182, 216, 88, 97, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.8 }))
  out.push(box(c, 176, 232, 190, 200, 88, 93, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 0.7 }))
  out.push(pl([c.w(112, 198, 92), c.w(170, 186, 92)], { 'stroke': K.accent, 'stroke-width': 5, 'stroke-linecap': 'round' }))
  out.push(cylZ(c, 222, 200, 88, 98, 8, { body: 'url(#kd-drum)', cap: K.metalTop, line: K.metalLine, lw: 0.7, n: 14 }))
  for (const [hx, hz] of [[226, 130], [226, 222]] as [number, number][]) {
    out.push(poly(circleZ(c, 60, 204, hz, 1.8, 8), { fill: K.metalLine }))
    void hx
  }
}

function drawConveyor(out: string[], c: Cam): void {
  const x0 = 300
  const x1 = 370
  const y0 = 300
  const y1 = 370
  const vy0 = 90
  const vy1 = 1265

  // vertical leg (along Y, beside left-wall machines)
  for (const [lx0, lx1] of [[x0, x0 + 12], [x1 - 12, x1]] as [number, number][])
    out.push(box(c, lx0, lx1, vy0, vy1, 58, 68, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 0.8 }))
  for (let y = 100; y < vy1 - 8; y += 22)
    out.push(cylX(c, x0 + 8, x1 - 8, y, 68, 10.5, { body: 'url(#kd-drum)', cap: K.metalTop, line: K.metalLine, lw: 0.6, n: 14 }))
  for (const y of [130, 280, 440, 600, 760, 920, 1080, 1220]) {
    out.push(box(c, x0 + 4, x0 + 14, y - 8, y + 8, 0, 58, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 0.8 }))
    out.push(box(c, x1 - 14, x1 - 4, y - 8, y + 8, 0, 58, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 0.8 }))
  }
  // horizontal leg (along X, in front of back-wall machines)
  for (const [ly0, ly1] of [[y0, y0 + 12], [y1 - 12, y1]] as [number, number][])
    out.push(box(c, x1, 1130, ly0, ly1, 58, 68, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 0.8 }))
  for (let x = x1 + 18; x < 1122; x += 22)
    out.push(cylY(c, x, y0 + 8, y1 - 8, 68, 10.5, { body: 'url(#kd-drum)', cap: K.metalTop, line: K.metalLine, lw: 0.6, n: 14 }))
  for (const x of [400, 560, 760, 940, 1110]) {
    out.push(box(c, x - 8, x + 8, y0 + 4, y0 + 14, 0, 58, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 0.8 }))
    out.push(box(c, x - 8, x + 8, y1 - 14, y1 - 4, 0, 58, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 0.8 }))
  }
  // corner transfer plate with ball bearings
  out.push(box(c, x0, x1, y0, y1, 60, 80, { top: 'url(#kd-metal-v)', front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
  for (const bx of [x0 + 20, 335, x1 - 20]) {
    for (const by of [y0 + 20, 335, y1 - 20])
      out.push(poly(circleZ(c, bx, by, 80.5, 5, 10), { 'fill': K.metalTop, 'stroke': K.metalLine, 'stroke-width': 0.8 }))
  }
  out.push(box(c, x0 + 6, x0 + 18, y0 + 6, y0 + 18, 0, 58, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 0.8 }))
  out.push(box(c, x1 - 18, x1 - 6, y1 - 18, y1 - 6, 0, 58, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 0.8 }))
  // small accent marks on the frames
  out.push(dots([c.w(x0 + 6, 220, 60.5), c.w(x0 + 6, 520, 60.5), c.w(x0 + 6, 700, 60.5)], 1.8, K.accent))
  out.push(dots([c.w(520, y1 - 6, 60.5), c.w(760, y1 - 6, 60.5), c.w(1000, y1 - 6, 60.5)], 1.8, K.accent))
}

export function workshopSvg(o: WorkshopOpts): string {
  const c = WC
  const out: string[] = [kDefs()]
  const cx = [turnedCam(c, 50, 20), movedCam(c, 350, 30), movedCam(c, 790, 35), turnedCam(c, 15, 950)]

  out.push(`<rect x="0" y="0" width="1320" height="720" fill="#e9e3d8"/>`)
  out.push(poly([c.w(0, 0, 0), c.w(1700, 0, 0), c.w(1700, 1370, 0), c.w(0, 1370, 0)], { fill: 'url(#kd-floor)' }))
  for (let x = 140; x < 1700; x += 260)
    out.push(ln(c.w(x, 0.4, 0), c.w(x, 0.4, 1370), { 'stroke': '#ddd5c7', 'stroke-width': 1, 'opacity': 0.65 }))
  for (let y = 130; y < 1370; y += 150)
    out.push(ln(c.w(0, y, 0.4), c.w(1700, y, 0.4), { 'stroke': '#ddd5c7', 'stroke-width': 1, 'opacity': 0.65 }))
  // back wall
  out.push(fY(c, 0, 1700, 0, 560, 0, '#ece6dc', '#d8cfc0', 1.2))
  for (let x = 60; x < 1700; x += 120)
    out.push(ln(c.w(x, 0.4, 0), c.w(x, 0.4, 560), { 'stroke': '#ddd5c7', 'stroke-width': 1, 'opacity': 0.8 }))
  for (const x of [80, 480, 900, 1320]) {
    out.push(fY(c, x, x + 110, 300, 430, 0.5, '#fbf8f1', '#d9d0bf', 1, 0.9))
    out.push(ln(c.w(x + 55, 0.6, 300), c.w(x + 55, 0.6, 430), { 'stroke': '#bfb5a2', 'stroke-width': 1.3 }))
    out.push(ln(c.w(x, 0.6, 365), c.w(x + 110, 0.6, 365), { 'stroke': '#bfb5a2', 'stroke-width': 1.2 }))
  }
  out.push(ln(c.w(0, 0, 560), c.w(1700, 0, 560), { 'stroke': '#cdc2b0', 'stroke-width': 2 }))
  // structural columns & ceiling beams
  for (const x of [40, 620, 1220, 1660])
    out.push(box(c, x - 16, x + 16, -24, 12, 0, 760, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
  out.push(ln(c.w(0, 2, 700), c.w(1700, 2, 700), { 'stroke': '#b9ae9a', 'stroke-width': 3 }))
  for (let x = 0; x < 1700; x += 100) {
    out.push(ln(c.w(x, 2, 700), c.w(x, 2, 615), { 'stroke': '#b9ae9a', 'stroke-width': 2.2 }))
    out.push(ln(c.w(x, 2, 700), c.w(x + 100, 2, 615), { 'stroke': '#c3b8a4', 'stroke-width': 1.6 }))
  }
  out.push(box(c, 20, 1680, 70, 170, 690, 720, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
  out.push(box(c, 70, 170, 60, 840, 690, 720, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
  // extraction filter on back wall and ducts
  out.push(box(c, 700, 860, 18, 58, 300, 408, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 1 }))
  out.push(poly(circleY(c, 780, 58.5, 354, 30, 24), { 'fill': 'url(#kd-drum-dark)', 'stroke': K.metalLine, 'stroke-width': 1.2 }))
  for (let k = 0; k < 6; k++)
    out.push(ln(circleY(c, 780, 59, 354, 27, 12)[k]!, circleY(c, 780, 59, 354, 27, 12)[(k * 2 + 1) % 12]!, { 'stroke': K.metalSide, 'stroke-width': 1.4 }))
  out.push(pl([c.w(160, 640, 720), c.w(160, 640, 320), c.w(168, 656, 250)], { 'stroke': K.metalLine, 'stroke-width': 26, 'stroke-linejoin': 'round' }))
  out.push(pl([c.w(160, 640, 720), c.w(160, 640, 320), c.w(168, 656, 250)], { 'stroke': K.metalFront, 'stroke-width': 22, 'stroke-linejoin': 'round' }))
  out.push(pl([c.w(160, 636, 720), c.w(160, 636, 320)], { 'stroke': K.metalTop, 'stroke-width': 7, 'stroke-linejoin': 'round', 'opacity': 0.7 }))
  out.push(pl([c.w(780, 58, 408), c.w(780, 58, 470), c.w(600, 90, 470), c.w(560, 110, 360), c.w(524, 118, 260)], { 'stroke': K.metalLine, 'stroke-width': 22, 'stroke-linejoin': 'round' }))
  out.push(pl([c.w(780, 58, 408), c.w(780, 58, 470), c.w(600, 90, 470), c.w(560, 110, 360), c.w(524, 118, 260)], { 'stroke': K.metalFront, 'stroke-width': 18, 'stroke-linejoin': 'round' }))
  // wall shelving right
  for (const [zx0, zx1] of [[1400, 1418], [1564, 1582]] as [number, number][])
    out.push(box(c, zx0, zx1, 14, 68, 0, 226, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.9 }))
  for (const sz of [8, 74, 140, 206])
    out.push(box(c, 1400, 1582, 14, 68, sz, sz + 6, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 0.8 }))
  out.push(box(c, 1416, 1472, 22, 60, 14, 50, { top: '#e0cfb4', front: '#cbb695', side: '#b7a07e', line: K.oakEdge, lw: 0.8 }))
  out.push(box(c, 1484, 1542, 24, 58, 14, 44, { top: '#dcc9ab', front: '#c8b392', side: '#b29b79', line: K.oakEdge, lw: 0.8 }))
  out.push(ln(c.w(1416, 36, 50.3), c.w(1472, 36, 50.3), { 'stroke': '#efe2ca', 'stroke-width': 1.2, 'opacity': 0.6 }))
  out.push(cylZ(c, 1436, 42, 80, 120, 19, { body: 'url(#kd-drum)', cap: '#e6dfd3', line: K.metalLine, lw: 0.8, n: 20 }))
  out.push(cylZ(c, 1480, 42, 80, 112, 16, { body: 'url(#kd-drum-brass)', cap: '#e4c98f', line: '#8a6d3c', lw: 0.8, n: 18 }))
  out.push(box(c, 1510, 1564, 24, 60, 80, 114, { top: '#e2d2b8', front: '#cdba9c', side: '#b7a282', line: K.oakEdge, lw: 0.8 }))
  out.push(box(c, 1416, 1468, 24, 60, 146, 184, { top: '#d9c7a9', front: '#c4b090', side: '#ad9777', line: K.oakEdge, lw: 0.8 }))
  for (let i = 0; i < 3; i++)
    out.push(poly([c.w(1506 + i * 16, 62, 146), c.w(1518 + i * 16, 62, 146), c.w(1518 + i * 16, 22, 196), c.w(1506 + i * 16, 22, 196)], { 'fill': i % 2 ? '#e7d6bb' : '#dcc7a6', 'stroke': K.oakEdge, 'stroke-width': 0.8 }))
  out.push(cylZ(c, 1450, 42, 212, 244, 17, { body: 'url(#kd-drum-dark)', cap: K.graphTop, line: K.ink, lw: 0.8, n: 18 }))
  out.push(box(c, 1500, 1558, 24, 60, 212, 244, { top: '#e0cfb4', front: '#cbb695', side: '#b7a07e', line: K.oakEdge, lw: 0.8 }))
  // sheet rack on back wall right
  stackSheets(out, c, 1168, 1390, 46, 268, 10, 0)
  for (const y of [42, 272])
    out.push(box(c, 1160, 1170, y - 6, y + 8, 0, 122, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
  out.push(box(c, 1158, 1398, 270, 282, 104, 116, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
  // pallets with blanks, flat pallets and compressor on the right
  out.push(box(c, 1330, 1460, 340, 476, 0, 12, { top: '#cdb38d', front: K.oakSide, side: K.oakSide, line: K.oakEdge, lw: 0.8 }))
  for (const py of [356, 394, 432, 458])
    out.push(box(c, 1326, 1464, py, py + 8, 12, 18, { top: K.oakTop, front: K.oak, side: K.oakSide, line: K.oakEdge, lw: 0.7 }))
  for (let i = 0; i < 3; i++)
    out.push(box(c, 1338 + i * 1.5, 1452 - i * 1.5, 350 + i * 1.5, 466 - i * 1.5, 18 + i * 6, 24 + i * 6, { top: i === 2 ? 'url(#kd-oak)' : '#e9dcc6', front: K.oakSide, side: K.coreDark, line: K.oakEdge, lw: 0.8 }))
  out.push(ln(c.w(1344, 380, 36.4), c.w(1442, 380, 36.4), { 'stroke': K.accent, 'stroke-width': 2.4, 'opacity': 0.55 }))
  for (let i = 0; i < 3; i++)
    out.push(box(c, 1478, 1608, 560, 690, i * 5, i * 5 + 5, { top: '#d2b992', front: K.oakSide, side: K.oakSide, line: K.oakEdge, lw: 0.7 }))
  out.push(box(c, 1610, 1680, 40, 130, 0, 74, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
  out.push(cylY(c, 1644, 50, 120, 96, 30, { body: 'url(#kd-drum)', cap: K.metalTop, line: K.metalLine, lw: 0.9, n: 24 }))
  out.push(dY(c, 1644, 120.5, 96, 8, K.metalLine, 0.5))
  out.push(poly([c.w(1180, 500, 0.6), c.w(1226, 500, 0.6), c.w(1226, 516, 0.6), c.w(1180, 516, 0.6)], { 'fill': '#3d3a35', 'stroke': '#66625a', 'stroke-width': 0.8 }))
  out.push(poly(circleZ(c, 1192, 508, 0.8, 4, 8), { fill: K.metalTop }), poly(circleZ(c, 1214, 508, 0.8, 4, 8), { fill: K.metalTop }))
  // stack of cut blanks between the saw and the conveyor
  out.push(box(c, 130, 260, 520, 650, 0, 12, { top: '#cdb38d', front: K.oakSide, side: K.oakSide, line: K.oakEdge, lw: 0.8 }))
  for (const py of [526, 562, 598, 632])
    out.push(box(c, 126, 264, py, py + 8, 12, 18, { top: K.oakTop, front: K.oak, side: K.oakSide, line: K.oakEdge, lw: 0.7 }))
  for (let i = 0; i < 5; i++)
    out.push(box(c, 138 + i * 1.2, 252 - i * 1.2, 530 + i * 1.2, 638 - i * 1.2, 18 + i * 6, 24 + i * 6, { top: i === 4 ? 'url(#kd-oak)' : '#e9dcc6', front: K.oakSide, side: K.coreDark, line: K.oakEdge, lw: 0.8 }))
  for (let i = 1; i < 6; i++)
    out.push(ln(c.w(146 + i * 19, 536, 48.3), c.w(146 + i * 19 + 3, 632, 48.3), { 'stroke': K.grain, 'stroke-width': 0.9, 'opacity': 0.4 }))
  out.push(ln(c.w(152, 566, 48.5), c.w(240, 566, 48.5), { 'stroke': K.accent, 'stroke-width': 2.4, 'opacity': 0.55 }))
  out.push(box(c, 146, 160, 540, 626, 48, 52, { top: '#dcc4a0', front: '#c9b08c', side: '#b39a78', line: K.oakEdge, lw: 0.7 }))
  // active station floor pad
  const pads: [number, number, number, number][] = [[16, 256, 944, 1358], [46, 232, 14, 456], [350, 690, 26, 266], [790, 1120, 31, 271]]
  const pad = pads[o.activeStation]

  if (pad)
    out.push(poly([c.w(pad[0] - 8, pad[2] - 8, 0.7), c.w(pad[1] + 8, pad[2] - 8, 0.7), c.w(pad[1] + 8, pad[3] + 8, 0.7), c.w(pad[0] - 8, pad[3] + 8, 0.7)], { 'fill': K.accent, 'opacity': 0.06, 'stroke': K.accent, 'stroke-width': 1.8, 'stroke-opacity': 0.5 }))
  // stations along the L: edge, drill, assembly along back wall, saw on left wall
  drawEdge(out, cx[0]!)
  drawDrill(out, cx[1]!)
  drawAssembly(out, cx[2]!)
  drawSaw(out, cx[3]!, o.pulse, o.showBlank)
  // roller conveyor along the L and the blank riding on it
  drawConveyor(out, c)
  const tx = o.trolleyX
  const ty = o.trolleyY
  const horizontal = ty <= 342 && tx > 345
  const bw = horizontal ? 62 : 40
  const bl = horizontal ? 40 : 62

  out.push(`<ellipse cx="${c.w(tx, ty, 0)[0] + 2}" cy="${c.w(tx, ty, 0)[1] + 2}" rx="${horizontal ? 44 : 32}" ry="${horizontal ? 18 : 26}" fill="#3a2c1d" opacity=".14"/>`)
  out.push(box(c, tx - bw / 2, tx + bw / 2, ty - bl / 2, ty + bl / 2, 80, 86, { top: 'url(#kd-oak)', front: K.oakSide, side: K.accent, line: K.oakEdge, lw: 0.9 }))
  if (horizontal) {
    for (let i = 1; i < 6; i++)
      out.push(ln(c.w(tx - 26 + i * 9, ty - bl / 2 + 4, 86.3), c.w(tx - 26 + i * 9, ty + bl / 2 - 4, 86.3), { 'stroke': K.grain, 'stroke-width': 0.9, 'opacity': 0.4 }))
    out.push(poly([c.w(tx - bw / 2 - 2, ty - bl / 2 - 2, 86.4), c.w(tx + bw / 2 + 2, ty - bl / 2 - 2, 86.4), c.w(tx + bw / 2 + 2, ty + bl / 2 + 2, 86.4), c.w(tx - bw / 2 - 2, ty + bl / 2 + 2, 86.4)], { 'fill': 'none', 'stroke': K.accent, 'stroke-width': 2, 'opacity': 0.6 + o.pulse * 0.4, 'stroke-linejoin': 'round' }))
  }
  else {
    for (let i = 1; i < 6; i++)
      out.push(ln(c.w(tx - bw / 2 + 4, ty - 26 + i * 9, 86.3), c.w(tx + bw / 2 - 4, ty - 26 + i * 9, 86.3), { 'stroke': K.grain, 'stroke-width': 0.9, 'opacity': 0.4 }))
    out.push(poly([c.w(tx - bw / 2 - 2, ty - bl / 2 - 2, 86.4), c.w(tx + bw / 2 + 2, ty - bl / 2 - 2, 86.4), c.w(tx + bw / 2 + 2, ty + bl / 2 + 2, 86.4), c.w(tx - bw / 2 - 2, ty + bl / 2 + 2, 86.4)], { 'fill': 'none', 'stroke': K.accent, 'stroke-width': 2, 'opacity': 0.6 + o.pulse * 0.4, 'stroke-linejoin': 'round' }))
  }
  // waste bin near saw outfeed
  out.push(cylZ(c, 252, 1320, 0, 54, 22, { body: 'url(#kd-drum-dark)', cap: '#57534c', line: K.ink, lw: 0.9, n: 22 }))
  out.push(poly(circleZ(c, 252, 1320, 54.2, 18, 18), { 'fill': '#2f2d29', 'stroke': '#6a655c', 'stroke-width': 0.8 }))
  out.push(poly([c.w(238, 1316, 54), c.w(246, 1320, 54), c.w(258, 1326, 84), c.w(250, 1322, 84)], { 'fill': K.oakSide, 'stroke': K.oakEdge, 'stroke-width': 0.7 }))
  out.push(poly([c.w(252, 1314, 54), c.w(260, 1316, 54), c.w(276, 1320, 78), c.w(268, 1318, 78)], { 'fill': '#e5d4b8', 'stroke': K.oakEdge, 'stroke-width': 0.7 }))
  // tool cart in the open floor right
  out.push(box(c, 1130, 1220, 600, 646, 16, 66, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.9 }))
  for (const [wx, wy] of [[1142, 608], [1206, 608], [1142, 638], [1206, 638]] as [number, number][])
    out.push(cylY(c, wx, wy - 4, wy + 4, 12, 12, { body: 'url(#kd-drum-dark)', cap: K.metalFront, line: K.ink, lw: 0.8, n: 14 }))
  out.push(fY(c, 1138, 1212, 28, 58, 646.4, '#3c3a35', '#5d5a54', 0.8))
  out.push(ln(c.w(1144, 646.6, 50), c.w(1206, 646.6, 50), { 'stroke': '#7c776d', 'stroke-width': 1.8 }))
  out.push(ln(c.w(1144, 646.6, 36), c.w(1206, 646.6, 36), { 'stroke': '#66625a', 'stroke-width': 1.6 }))
  // workers
  worker(out, 452, 1050, -1, 1.15)
  worker(out, 270, 60, 1, 1.05)
  worker(out, 728, 250, 1, 1)
  worker(out, 1140, 250, -1, 1)

  return out.join('')
}

export function workshopFullSvg(o: WorkshopOpts): string {
  return fullSvg(workshopSvg(o))
}

// ---------------------------------------------------------------------------
// Cutting - 3D view and plan view
// ---------------------------------------------------------------------------

const CC = makeCam(190, 240, 24, 32, 1.06)

export const CUT = {
  sheetX0: 140,
  sheetX1: 580,
  sheetY0: 40,
  sheetY1: 340,
  top: 112,
  cut1X: 442,
  cut2Y: 252,
  blankX0: 442,
  blankX1: 580,
  blankY0: 40,
  blankY1: 252,
  kerf: 4,
}

function sheetFaceLayers(c: Cam, x0: number, x1: number, y: number, z0: number, z1: number, withSpeck: boolean, vertical = false): string {
  let out = ''

  if (!vertical) {
    out += fY(c, x0, x1, z0 + 1.6, z1 - 1.6, y, K.core, undefined)
    out += fY(c, x0, x1, z1 - 1.6, z1, y + 0.2, K.laminate, undefined)
    out += fY(c, x0, x1, z0, z0 + 1.6, y + 0.2, K.laminate, undefined)
    if (withSpeck) {
      for (let i = 0; i * 7 < (x1 - x0) - 6; i++) {
        const sx = x0 + 4 + i * 7
        const sz = z0 + 3 + (mul(i * 13.3 + x0) > 0.5 ? 5.5 : 8.5)

        out += dots([c.w(sx, y + 0.4, sz)], 0.9, i % 3 === 0 ? K.speckL : K.speck, 0.7)
      }
    }
  }
  else {
    out += fX(c, x0, y, y + 1, 0, 0, 'none')
  }

  return out
}

function bladeX(c: Cam, cx: number, cy: number, cz: number, rad: number, angle: number): string {
  const out: string[] = []

  out.push(cylX(c, cx - 3, cx + 3, cy, cz, rad, { body: 'url(#kd-drum)', cap: '#f8f5ee', line: '#4a4741', lw: 1.4, n: 40 }))
  const y = cx + 3.3

  for (let k = 0; k < 16; k++) {
    const a = angle + (k * Math.PI * 2) / 16
    const t0 = c.w(y, cy + (rad + 4) * Math.cos(a - 0.12), cz + (rad + 4) * Math.sin(a - 0.12))
    const t1 = c.w(y, cy + (rad + 6.5) * Math.cos(a), cz + (rad + 6.5) * Math.sin(a))
    const t2 = c.w(y, cy + rad * Math.cos(a + 0.12), cz + rad * Math.sin(a + 0.12))

    out.push(poly([t0, t1, t2], { 'fill': '#f1eee6', 'stroke': '#4a4741', 'stroke-width': 0.8 }))
  }
  const ring = circleX(c, y, cy, cz, rad - 5, 34)

  out.push(poly(ring, { 'fill': 'none', 'stroke': K.metalLine, 'stroke-width': 0.9, 'opacity': 0.85 }))
  for (let k = 0; k < 4; k++) {
    const a = angle + k * Math.PI / 2

    out.push(ln(c.w(y + 0.2, cy + 6 * Math.cos(a), cz + 6 * Math.sin(a)), c.w(y + 0.2, cy + (rad - 8) * Math.cos(a), cz + (rad - 8) * Math.sin(a)), { 'stroke': K.graphFront, 'stroke-width': 2.4, 'stroke-linecap': 'round' }))
  }
  out.push(poly(circleX(c, y + 0.4, cy, cz, 6.5, 20), { 'fill': K.metalFront, 'stroke': K.metalLine, 'stroke-width': 0.9 }))
  out.push(dots([c.w(y + 0.6, cy, cz)], 1.8, K.graphFront))
  out.push(poly(circleX(c, y + 0.5, cy + rad * 0.62, cz + rad * 0.7, 2.4, 10), { fill: K.accent }))

  return out.join('')
}

function bladeY(c: Cam, cx: number, cy: number, cz: number, rad: number, angle: number): string {
  const out: string[] = []

  out.push(cylY(c, cx, cy - 3, cy + 3, cz, rad, { body: 'url(#kd-drum)', cap: '#f8f5ee', line: '#4a4741', lw: 1.4, n: 40 }))
  const y = cy + 3.3

  for (let k = 0; k < 16; k++) {
    const a = angle + (k * Math.PI * 2) / 16
    const t0 = c.w(cx + (rad + 4) * Math.cos(a - 0.12), y, cz + (rad + 4) * Math.sin(a - 0.12))
    const t1 = c.w(cx + (rad + 6.5) * Math.cos(a), y, cz + (rad + 6.5) * Math.sin(a))
    const t2 = c.w(cx + rad * Math.cos(a + 0.12), y, cz + rad * Math.sin(a + 0.12))

    out.push(poly([t0, t1, t2], { 'fill': '#f1eee6', 'stroke': '#4a4741', 'stroke-width': 0.8 }))
  }
  out.push(poly(circleY(c, cx, y, cz, rad - 5, 34), { 'fill': 'none', 'stroke': K.metalLine, 'stroke-width': 0.9, 'opacity': 0.85 }))
  for (let k = 0; k < 4; k++) {
    const a = angle + k * Math.PI / 2

    out.push(ln(c.w(cx + 6 * Math.cos(a), y + 0.2, cz + 6 * Math.sin(a)), c.w(cx + (rad - 8) * Math.cos(a), y + 0.2, cz + (rad - 8) * Math.sin(a)), { 'stroke': K.graphFront, 'stroke-width': 2.4, 'stroke-linecap': 'round' }))
  }
  out.push(poly(circleY(c, cx, y + 0.4, cz, 6.5, 20), { 'fill': K.metalFront, 'stroke': K.metalLine, 'stroke-width': 0.9 }))
  out.push(dots([c.w(cx, y + 0.6, cz)], 1.8, K.graphFront))
  out.push(poly(circleY(c, cx + rad * 0.62, y + 0.5, cz + rad * 0.7, 2.4, 10), { fill: K.accent }))

  return out.join('')
}

function cutPlanPath(points: [number, number][], hole: [number, number][] | null): string {
  const outer = `${points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]} ${p[1]}`).join(' ')} Z`

  if (!hole)
    return outer
  const inner = `${[...hole].reverse().map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]} ${p[1]}`).join(' ')} Z`

  return `${outer} ${inner}`
}

export interface CutState { local: number }

export function cut3dSvg(local: number): string {
  const c = CC
  const out: string[] = [kDefs()]
  const feed = ease(range(local, 0, 0.12))
  const drop = ease(range(local, 0.08, 0.15))
  const c1 = range(local, 0.27, 0.55)
  const c2 = range(local, 0.63, 0.83)
  const sep = ease(range(local, 0.83, 0.93))
  const pulse = Math.max(0, Math.sin(range(local, 0.93, 1) * Math.PI))
  const dx = -80 * (1 - feed)
  const sx0 = CUT.sheetX0 + dx
  const sx1 = CUT.sheetX1 + dx
  const blankDx = sep * 46
  const blankDy = sep * 8
  const blankDz = sep * 9
  const beamLift = (1 - drop) * 28

  out.push(`<rect x="0" y="0" width="1320" height="720" fill="#f4efe5"/>`)
  // floor shadow
  out.push(poly([c.w(30, 0, 0), c.w(1130, 0, 0), c.w(1180, 430, 0), c.w(-10, 430, 0)], { fill: '#3a2c1d', opacity: 0.1 }))
  // table base
  out.push(box(c, 20, 1100, 20, 400, 0, 64, { top: K.graphTop, front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 1.1 }))
  for (const x of [60, 380, 740, 1060]) {
    out.push(fY(c, x, x + 34, 12, 52, 400.4, '#2c2a26', '#454039', 0.9))
    out.push(dots([c.w(x + 10, 400.6, 32), c.w(x + 24, 400.6, 32)], 1.8, K.metalSide))
  }
  // table top
  out.push(box(c, 0, 1120, -10, 410, 64, 96, { top: 'url(#kd-metal-v)', front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 1.1 }))
  for (let x = 60; x <= 1080; x += 92)
    out.push(ln(c.w(x, 410.3, 68), c.w(x, 410.3, 92), { 'stroke': '#57534c', 'stroke-width': 1.4 }))
  for (let x = 100; x <= 1060; x += 24)
    out.push(ln(c.w(x, 404, 96.4), c.w(x, 410, 96.4), { 'stroke': K.metalLine, 'stroke-width': (x % 96 === 4) ? 1.6 : 1 }))
  for (let y = 20; y <= 380; y += 60)
    out.push(ln(c.w(1090, y, 96.4), c.w(1110, y, 96.4), { 'stroke': K.metalLine, 'stroke-width': 1.2, 'opacity': 0.6 }))
  out.push(ln(c.w(0, 410.4, 95.2), c.w(1120, 410.4, 95.2), { 'stroke': '#7a766e', 'stroke-width': 1.4 }))
  for (let i = 0; i < 5; i++) {
    out.push(box(c, 776 + i * 1.2, 1050 - i * 1.2, 66 + i * 1.2, 356 - i * 1.2, 96 + i * 6, 102 + i * 6, { top: i === 4 ? 'url(#kd-oak)' : '#e7d8c0', front: K.oakSide, side: K.coreDark, line: K.oakEdge, lw: 0.8 }))
  }
  for (let i = 1; i < 18; i++) {
    const gx = 790 + i * 14.6 + (mul(i * 3.3) - 0.5) * 5

    out.push(ln(c.w(gx, 74, 126.4), c.w(gx + (mul(i * 2.7) - 0.5) * 4, 350, 126.4), { 'stroke': K.grain, 'stroke-width': 1, 'opacity': 0.38 }))
  }

  // sheet top
  const holes = sep > 0.01 ? [[c.w(CUT.blankX0 + blankDx, CUT.blankY0 + blankDy, 112.4), c.w(CUT.blankX1 + blankDx, CUT.blankY0 + blankDy, 112.4), c.w(CUT.blankX1 + blankDx, CUT.blankY1 + blankDy, 112.4), c.w(CUT.blankX0 + blankDx, CUT.blankY1 + blankDy, 112.4)]] : null
  const outerPts: [number, number][] = [c.w(sx0, CUT.sheetY0, 112.4), c.w(sx1, CUT.sheetY0, 112.4), c.w(sx1, CUT.sheetY1, 112.4), c.w(sx0, CUT.sheetY1, 112.4)]

  if (holes) {
    const holePts: [number, number][] = [c.w(CUT.blankX0, CUT.blankY0, 112.4), c.w(CUT.blankX1, CUT.blankY0, 112.4), c.w(CUT.blankX1, CUT.blankY1, 112.4), c.w(CUT.blankX0, CUT.blankY1, 112.4)]

    out.push(`<path d="${cutPlanPath(outerPts, holePts)}" fill="url(#kd-oak)" fill-rule="evenodd" stroke="${K.oakEdge}" stroke-width="1.2"/>`)
  }
  else {
    out.push(poly(outerPts, { 'fill': 'url(#kd-oak)', 'stroke': K.oakEdge, 'stroke-width': 1.2 }))
  }
  for (let i = 1; i < 44; i++) {
    const gx = CUT.sheetX0 + dx + 6 + i * 9.8 + (mul(i * 3.1) - 0.5) * 3

    if (gx > sx1 - 4)
      continue
    if (sep > 0.01 && gx > CUT.blankX0 - 2 && gx < CUT.blankX1 + 2)
      continue
    out.push(ln(c.w(gx, CUT.sheetY0 + 5, 112.5), c.w(gx + (mul(i * 5.7) - 0.5) * 3, CUT.sheetY1 - 5, 112.5), { 'stroke': K.grain, 'stroke-width': 1.1, 'opacity': 0.42, 'stroke-linecap': 'round' }))
  }
  // sheet edges (front & right)
  out.push(poly([c.w(sx0, CUT.sheetY1, 96), c.w(sx1, CUT.sheetY1, 96), c.w(sx1, CUT.sheetY1, 112), c.w(sx0, CUT.sheetY1, 112)], { 'fill': K.core, 'stroke': K.oakEdge, 'stroke-width': 1 }))
  out.push(sheetFaceLayers(c, sx0, sx1, CUT.sheetY1, 96, 112, true))
  out.push(poly([c.w(sx1, CUT.sheetY0, 96), c.w(sx1, CUT.sheetY1, 96), c.w(sx1, CUT.sheetY1, 112), c.w(sx1, CUT.sheetY0, 112)], { 'fill': K.coreDark, 'stroke': K.oakEdge, 'stroke-width': 1 }))
  for (let i = 0; i < 32; i++) {
    const py = CUT.sheetY0 + 6 + i * 9
    const pz = 99 + mul(i * 5.3) * 10

    out.push(dots([c.w(sx1, py, pz)], 0.9, i % 3 === 0 ? K.speckL : K.speck, 0.65))
  }
  out.push(poly([c.w(sx0, CUT.sheetY1, 96), c.w(sx1, CUT.sheetY1, 96), c.w(sx1, CUT.sheetY1, 100), c.w(sx0, CUT.sheetY1, 100)], { fill: K.laminate, opacity: 0.85 }))
  // door blank highlight
  const hPts: P2[] = [c.w(CUT.blankX0 + dx, CUT.blankY0, 112.7), c.w(CUT.blankX1 + dx, CUT.blankY0, 112.7), c.w(CUT.blankX1 + dx, CUT.blankY1, 112.7), c.w(CUT.blankX0 + dx, CUT.blankY1, 112.7)]

  if (sep <= 0.01) {
    out.push(poly(hPts, { fill: K.accent, opacity: 0.09 + pulse * 0.08 }))
    out.push(poly(hPts, { 'fill': 'none', 'stroke': K.accent, 'stroke-width': 3, 'stroke-linejoin': 'round', 'pathLength': 100, 'stroke-dasharray': 100, 'stroke-dashoffset': 0 }))
  }
  // kerfs
  if (c1 > 0) {
    const yEnd = CUT.sheetY0 + (CUT.sheetY1 - CUT.sheetY0) * Math.min(1, c1)

    out.push(fZ(c, CUT.cut1X - 2.4, CUT.cut1X + 2.4, CUT.sheetY0, yEnd, 112.9, '#2d261f', undefined, 1, 0.9))
    out.push(ln(c.w(CUT.cut1X - 3.2, CUT.sheetY0, 113.1), c.w(CUT.cut1X - 3.2, yEnd, 113.1), { 'stroke': K.accentHi, 'stroke-width': 1.2, 'opacity': 0.7 }))
  }
  if (c2 > 0) {
    const xEnd = CUT.blankX0 + (CUT.blankX1 - CUT.blankX0) * Math.min(1, c2)

    out.push(fZ(c, CUT.blankX0, xEnd, CUT.cut2Y - 2.4, CUT.cut2Y + 2.4, 112.9, '#2d261f', undefined, 1, 0.9))
    out.push(ln(c.w(CUT.blankX0, CUT.cut2Y + 3.2, 113.1), c.w(xEnd, CUT.cut2Y + 3.2, 113.1), { 'stroke': K.accentHi, 'stroke-width': 1.2, 'opacity': 0.7 }))
  }
  // carving: cut face on sheet after c1 (visible strip front face of the cut? draw thin dark edges)
  if (c1 > 0.05) {
    const yEnd = CUT.sheetY0 + (CUT.sheetY1 - CUT.sheetY0) * Math.min(1, c1)

    out.push(ln(c.w(CUT.cut1X + 3, CUT.sheetY0, 112.2), c.w(CUT.cut1X + 3, yEnd, 112.2), { 'stroke': K.oakEdge, 'stroke-width': 0.9, 'opacity': 0.5 }))
  }

  // ---- cut 1: beam along Y at x=442 + carriage under it
  const showCut1 = local < 0.585
  const carY = CUT.sheetY0 + (CUT.sheetY1 - CUT.sheetY0 - 4) * c1
  const carX = CUT.blankX0 + 8 + (CUT.blankX1 - CUT.blankX0 - 12) * c2
  const spin = local * 160

  if (showCut1) {
    const bx0 = CUT.cut1X - 20
    const bx1 = CUT.cut1X + 20
    // gantry legs & beam
    const beamZ0 = 150 + beamLift
    const beamZ1 = 172 + beamLift

    out.push(box(c, bx0 - 10, bx1 + 10, -34, -6, 96, beamZ0, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
    out.push(box(c, bx0 - 10, bx1 + 10, 360, 392, 96, beamZ0, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
    out.push(box(c, bx0, bx1, -34, 360, beamZ0, beamZ1, { top: K.graphTop, front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 1.1 }))
    out.push(pl([c.w(CUT.cut1X, 172, beamZ1 + 2), c.w(CUT.cut1X, 160, 300), c.w(CUT.cut1X, 60, 380)], { 'stroke': K.metalLine, 'stroke-width': 13, 'stroke-linejoin': 'round' }))
    if (c1 > 0.01 && c1 < 0.99) {
      out.push(poly([c.w(CUT.cut1X + 4, carY - 34, 96), c.w(CUT.cut1X + 44, carY - 34, 96), c.w(CUT.cut1X + 44, carY - 34, 146), c.w(CUT.cut1X + 4, carY - 34, 146)], { 'fill': '#e8e4dc', 'opacity': 0.22, 'stroke': K.metalLine, 'stroke-width': 1.3 }))
      out.push(poly([c.w(CUT.cut1X + 44, carY - 34, 96), c.w(CUT.cut1X + 44, carY + 30, 96), c.w(CUT.cut1X + 44, carY + 30, 146), c.w(CUT.cut1X + 44, carY - 34, 146)], { 'fill': '#e8e4dc', 'opacity': 0.18, 'stroke': K.metalLine, 'stroke-width': 1.3 }))
      out.push(poly([c.w(CUT.cut1X + 4, carY + 30, 146), c.w(CUT.cut1X + 44, carY + 30, 146), c.w(CUT.cut1X + 44, carY - 34, 146), c.w(CUT.cut1X + 4, carY - 34, 146)], { 'fill': '#f4f1ea', 'opacity': 0.3, 'stroke': K.metalLine, 'stroke-width': 1.3 }))
      out.push(cylX(c, CUT.cut1X + 8, CUT.cut1X + 41, carY, 124, 15, { body: 'url(#kd-drum-dark)', cap: K.graphTop, line: K.ink, lw: 1, n: 24 }))
      out.push(ln(c.w(CUT.cut1X + 20, carY - 10, 104), c.w(CUT.cut1X + 38, carY + 6, 134), { 'stroke': K.graphSide, 'stroke-width': 2.2 }))
      out.push(ln(c.w(CUT.cut1X + 20, carY + 10, 104), c.w(CUT.cut1X + 38, carY - 6, 134), { 'stroke': K.graphSide, 'stroke-width': 2.2 }))
      out.push(box(c, CUT.cut1X + 2, CUT.cut1X + 20, carY - 40, carY - 28, 100, 132, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.9 }))
      out.push(poly([c.w(CUT.cut1X + 44, carY - 34, 96), c.w(CUT.cut1X + 70, carY - 34, 96), c.w(CUT.cut1X + 70, carY - 34, 140), c.w(CUT.cut1X + 44, carY - 34, 140)], { 'fill': K.graphFront, 'stroke': K.ink, 'stroke-width': 1 }))
      out.push(bladeX(c, CUT.cut1X, carY, 104, 44, spin))
    }
    if (c1 >= 0.99)
      out.push(box(c, CUT.cut1X + 2, CUT.cut1X + 64, 320, 366, 96, 142, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
  }
  else {
    // ---- cut 2: beam along X at y=252, carriage across the strip
    const by = CUT.cut2Y
    const beamZ0 = 150 + beamLift * 0.3
    const beamZ1 = 172 + beamLift * 0.3

    out.push(box(c, 400, 420, by - 26, by + 26, 96, beamZ0, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
    out.push(box(c, 604, 624, by - 26, by + 26, 96, beamZ0, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
    out.push(box(c, 408, 616, by - 22, by + 22, beamZ0, beamZ1, { top: K.graphTop, front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 1.1 }))
    for (const xx of [444, 500, 556, 596])
      out.push(fY(c, xx, xx + 12, beamZ0 + 6, beamZ1 - 5, by + 22.4, '#2c2a26', '#4f4b44', 0.8))
    out.push(pl([c.w(500, by, 172), c.w(500, by + 70, 300), c.w(500, by + 90, 370)], { 'stroke': K.metalLine, 'stroke-width': 13, 'stroke-linejoin': 'round' }))
    if (c2 > 0.01 && c2 < 0.99) {
      out.push(poly([c.w(carX - 34, by + 4, 96), c.w(carX + 34, by + 4, 96), c.w(carX + 34, by + 4, 144), c.w(carX - 34, by + 4, 144)], { 'fill': '#e8e4dc', 'opacity': 0.22, 'stroke': K.metalLine, 'stroke-width': 1.3 }))
      out.push(poly([c.w(carX - 34, by + 4, 144), c.w(carX + 34, by + 4, 144), c.w(carX + 34, by + 38, 144), c.w(carX - 34, by + 38, 144)], { 'fill': '#f4f1ea', 'opacity': 0.3, 'stroke': K.metalLine, 'stroke-width': 1.3 }))
      out.push(poly([c.w(carX + 34, by + 4, 96), c.w(carX + 34, by + 38, 96), c.w(carX + 34, by + 38, 144), c.w(carX + 34, by + 4, 144)], { 'fill': '#e8e4dc', 'opacity': 0.18, 'stroke': K.metalLine, 'stroke-width': 1.3 }))
      out.push(cylY(c, carX, by + 4, by + 38, 122, 15, { body: 'url(#kd-drum-dark)', cap: K.graphTop, line: K.ink, lw: 1, n: 24 }))
      out.push(ln(c.w(carX - 16, by + 14, 104), c.w(carX + 12, by + 30, 134), { 'stroke': K.graphSide, 'stroke-width': 2.2 }))
      out.push(ln(c.w(carX + 12, by + 14, 104), c.w(carX - 16, by + 30, 134), { 'stroke': K.graphSide, 'stroke-width': 2.2 }))
      out.push(bladeY(c, carX, by, 104, 44, spin))
    }
    if (c2 >= 0.99 && sep <= 0.01)
      out.push(box(c, 588, 618, by + 2, by + 42, 96, 140, { top: K.graphTop, front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1 }))
  }

  // separated blank prism
  if (sep > 0.015) {
    const bx0 = CUT.blankX0 + blankDx
    const bx1 = CUT.blankX1 + blankDx
    const by0 = CUT.blankY0 + blankDy
    const by1 = CUT.blankY1 + blankDy
    const bz0 = 96 + blankDz
    const bz1 = 112 + blankDz

    out.push(poly([c.w(bx0, by0, bz1), c.w(bx1, by0, bz1), c.w(bx1, by1, bz1), c.w(bx0, by1, bz1)], { 'fill': 'url(#kd-oak)', 'stroke': K.oakEdge, 'stroke-width': 1.2 }))
    for (let i = 1; i < 15; i++) {
      const gx = bx0 + 6 + i * 9.2 + (mul(i * 4.3) - 0.5) * 3

      out.push(ln(c.w(gx, by0 + 5, bz1 + 0.2), c.w(gx + (mul(i * 2.9) - 0.5) * 3, by1 - 5, bz1 + 0.2), { 'stroke': K.grain, 'stroke-width': 1.1, 'opacity': 0.42 }))
    }
    out.push(poly([c.w(bx0, by1, bz0), c.w(bx1, by1, bz0), c.w(bx1, by1, bz1), c.w(bx0, by1, bz1)], { 'fill': K.core, 'stroke': K.oakEdge, 'stroke-width': 1 }))
    out.push(fY(c, bx0, bx1, bz1 - 1.8, bz1, by1 + 0.2, K.laminate))
    out.push(fY(c, bx0, bx1, bz0, bz0 + 1.8, by1 + 0.2, K.laminate))
    for (let i = 0; i < 18; i++) {
      const px = bx0 + 5 + i * 7.4
      const pz = bz0 + 3.6 + (i % 3) * 4.2

      out.push(dots([c.w(px, by1 + 0.4, pz)], 0.9, i % 3 === 0 ? K.speckL : K.speck, 0.72))
    }
    out.push(poly([c.w(bx1, by0, bz0), c.w(bx1, by1, bz0), c.w(bx1, by1, bz1), c.w(bx1, by0, bz1)], { 'fill': K.coreDark, 'stroke': K.oakEdge, 'stroke-width': 1 }))
    for (let i = 0; i < 28; i++) {
      const py = by0 + 6 + i * 7.3
      const pz = bz0 + 3.5 + (i % 4) * 3.6

      out.push(dots([c.w(bx1 + 0.1, py, pz)], 0.9, i % 3 === 0 ? K.speckL : K.speck, 0.68))
    }
    out.push(poly([c.w(bx0, by0, bz0), c.w(bx0, by1, bz0), c.w(bx0, by1, bz1), c.w(bx0, by0, bz1)], { 'fill': K.coreDark, 'stroke': K.oakEdge, 'stroke-width': 0.9, 'opacity': 0.9 }))
    out.push(poly([c.w(bx0, by0, bz1), c.w(bx1, by0, bz1), c.w(bx1, by1, bz1), c.w(bx0, by1, bz1)], { 'fill': 'none', 'stroke': K.accent, 'stroke-width': 2.6, 'opacity': 0.65 + pulse * 0.35, 'stroke-linejoin': 'round' }))
    out.push(poly([c.w(bx0, by1, bz0 + 4), c.w(bx0, by0, bz0 + 4), c.w(bx0, by0, bz0 + 9), c.w(bx0, by1, bz0 + 9)], { fill: K.accent, opacity: 0 }))
  }

  return out.join('')
}

export function cutPlanSvg(local: number): string {
  const c1 = range(local, 0.34, 0.6)
  const c2 = range(local, 0.67, 0.84)
  const done = local > 0.84
  const out: string[] = [kDefs()]

  out.push(`<rect x="0" y="0" width="1320" height="720" fill="#f6f1e8"/>`)
  const sx = 320
  const sy = 104
  const sw = 660
  const sh = 450
  const k = sw / 440

  out.push(`<rect x="${sx + 12}" y="${sy + 16}" width="${sw}" height="${sh}" rx="4" fill="#3a2c1d" opacity=".12"/>`)
  out.push(`<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="url(#kd-oak)" stroke="${K.oakEdge}" stroke-width="2.4"/>`)
  for (let i = 1; i < 40; i++) {
    const gx = sx + (i * sw) / 40 + (mul(i * 3.3) - 0.5) * 5

    out.push(`<path d="M${r1(gx)} ${sy + 8} V${sy + sh - 8}" stroke="${K.grain}" stroke-width="1.6" opacity=".45" stroke-linecap="round"/>`)
  }
  // left panel & strip
  const cut1x = sx + (CUT.cut1X - CUT.sheetX0) * k
  const cut2y = sy + (CUT.cut2Y - CUT.sheetY0) * k
  const bx0 = sx + (CUT.blankX0 - CUT.sheetX0) * k
  const bx1 = sx + (CUT.blankX1 - CUT.sheetX0) * k
  const by0 = sy
  const by1 = cut2y

  // cut 1 line
  out.push(`<rect x="${cut1x - 2}" y="${sy}" width="4" height="${sh}" fill="${K.accent}" opacity="${c1 > 0.02 ? 0.9 : 0.35}"/>`)
  out.push(`<path d="M${cut1x} ${sy - 30} V${sy + sh + 30}" stroke="${K.accent}" stroke-width="3" stroke-dasharray="14 10" fill="none" opacity="${local > 0.06 && local < 0.34 ? 0.95 : 0.4}"/>`)
  out.push(`<circle cx="${cut1x}" cy="${sy - 46}" r="18" fill="${K.accent}"/>`)
  out.push(`<text x="${cut1x}" y="${sy - 40}" text-anchor="middle" font-size="20" font-family="IBM Plex Mono, monospace" fill="#fff">1</text>`)
  // cut 2 line
  out.push(`<path d="M${bx0 - 34} ${cut2y} H${bx1 + 34}" stroke="${K.accent}" stroke-width="3" stroke-dasharray="14 10" fill="none" opacity="${local > 0.06 && local < 0.34 ? 0.95 : 0.4}"/>`)
  out.push(`<circle cx="${bx1 + 52}" cy="${cut2y}" r="18" fill="${K.accent}"/>`)
  out.push(`<text x="${bx1 + 52}" y="${cut2y + 6}" text-anchor="middle" font-size="20" font-family="IBM Plex Mono, monospace" fill="#fff">2</text>`)
  // door blank highlighted
  out.push(`<rect x="${bx0}" y="${by0}" width="${bx1 - bx0}" height="${by1 - by0}" fill="${K.accent}" opacity=".12"/>`)
  out.push(`<rect x="${bx0}" y="${by0}" width="${bx1 - bx0}" height="${by1 - by0}" fill="none" stroke="${K.accent}" stroke-width="${done ? 5 : 4}" stroke-linejoin="round"/>`)
  if (done) {
    out.push(`<rect x="${bx0 + 6}" y="${by0 + 6}" width="${bx1 - bx0 - 12}" height="${by1 - by0 - 12}" fill="none" stroke="${K.accentHi}" stroke-width="1.6" stroke-dasharray="8 8"/>`)
  }
  out.push(`<text x="${(bx0 + bx1) / 2}" y="${by0 + 200}" text-anchor="middle" font-size="17" font-family="Inter Variable, sans-serif" font-weight="600" fill="${K.accentDark}">заготовка</text>`)
  out.push(`<text x="${(bx0 + bx1) / 2}" y="${by0 + 222}" text-anchor="middle" font-size="17" font-family="Inter Variable, sans-serif" font-weight="600" fill="${K.accentDark}">дверцы</text>`)
  out.push(`<text x="${sx + 26}" y="${sy + sh - 24}" font-size="17" font-family="Inter Variable, sans-serif" fill="${K.oakEdge}">Лист ЛДСП</text>`)
  // dimensions stylization
  out.push(`<path d="M${bx0} ${by0 - 18} H${bx1}" stroke="${K.graphFront}" stroke-width="1.4" marker-start="url(#kdim)" marker-end="url(#kdim)"/>`)
  out.push(`<path d="M${bx0} ${by0 - 10} V${by0 - 26} M${bx1} ${by0 - 10} V${by0 - 26}" stroke="${K.graphFront}" stroke-width="1.4"/>`)
  out.push(`<path d="M${bx1 + 20} ${by0} V${by1}" stroke="${K.graphFront}" stroke-width="1.4"/>`)
  out.push(`<path d="M${bx1 + 12} ${by0} H${bx1 + 28} M${bx1 + 12} ${by1} H${bx1 + 28}" stroke="${K.graphFront}" stroke-width="1.4"/>`)
  out.push(`<text x="${(bx0 + bx1) / 2}" y="${by0 - 28}" text-anchor="middle" font-size="15" font-family="IBM Plex Mono, monospace" fill="${K.graphFront}">ширина дверцы</text>`)
  out.push(`<text x="${bx1 + 40}" y="${(by0 + by1) / 2}" font-size="15" font-family="IBM Plex Mono, monospace" fill="${K.graphFront}">высота</text>`)
  out.push(`<text x="${bx1 + 40}" y="${(by0 + by1) / 2 + 20}" font-size="15" font-family="IBM Plex Mono, monospace" fill="${K.graphFront}">дверцы</text>`)
  out.push(`<text x="40" y="52" font-size="18" font-family="IBM Plex Mono, monospace" fill="${K.metalLine}">КАРТА РАСКРОЯ · ВИД СВЕРХУ</text>`)
  out.push(`<text x="40" y="80" font-size="15" font-family="Inter Variable, sans-serif" fill="${K.metalLine}">долевое направление древесного рисунка - вдоль высоты дверцы</text>`)
  // grain direction ticks (no arrows, small ticks)
  for (let i = 0; i < 4; i++)
    out.push(`<path d="M${56 + i * 14} ${560} V${596}" stroke="${K.oakSide}" stroke-width="3" opacity=".6" stroke-linecap="round"/>`)
  out.push(`<text x="40" y="${sy + 26}" font-size="15" font-family="IBM Plex Mono, monospace" fill="${K.oakEdge}" opacity=".8">ЛДСП</text>`)
  out.push(`<text x="${cut1x}" y="${sy + sh + 34}" text-anchor="middle" font-size="15" font-family="IBM Plex Mono, monospace" fill="${K.metalLine}">1 - продольный рез полосы</text>`)
  out.push(`<text x="${sx - 18}" y="${cut2y + 2}" text-anchor="end" font-size="15" font-family="IBM Plex Mono, monospace" fill="${K.metalLine}">2 - поперечный</text>`)
  out.push(`<text x="${sx - 18}" y="${cut2y + 22}" text-anchor="end" font-size="15" font-family="IBM Plex Mono, monospace" fill="${K.metalLine}">рез полосы</text>`)
  void c2

  return fullSvg(out.join(''))
}

// ---------------------------------------------------------------------------
// Drilling center - 3D view, cup close-up card, assembly table view
// ---------------------------------------------------------------------------

const DC = makeCam(330, 250, 24, 36, 0.9)

function drillCup(c: Cam, cx: number, cy: number, zTop: number, R: number, depth: number, id: string): string {
  const out: string[] = []
  const dd = Math.max(0, depth)

  if (dd <= 0.05)
    return ''
  const rimPts = circleZ(c, cx, cy, zTop + 0.3, R, 30)
  const rimStr = rimPts.map(p => `${p[0]},${p[1]}`).join(' ')

  out.push(`<defs><clipPath id="kd-hole-${id}"><polygon points="${rimStr}"/></clipPath></defs>`)
  out.push(poly(rimPts, { 'fill': '#5a452f', 'stroke': K.oakEdge, 'stroke-width': 1.2 }))
  const zB = zTop - dd

  if (dd > 1.2) {
    const inner: string[] = []

    inner.push(poly(circleZ(c, cx, cy, zB, R * 0.68, 26), { 'fill': 'url(#kd-hole)', 'stroke': '#4c3a26', 'stroke-width': 0.8 }))
    for (let k = 1; k <= 3; k++) {
      const rr = R * 0.68 * (k / 3.3)
      const arc: P2[] = []

      for (let i = 0; i <= 8; i++) {
        const t = Math.PI * 0.15 + (i / 8) * Math.PI * 0.9

        arc.push(c.w(cx + rr * Math.cos(t), cy + rr * Math.sin(t), zB + 0.3))
      }
      inner.push(pl(arc, { 'stroke': '#7a5c3b', 'stroke-width': 1.1, 'opacity': 0.7, 'stroke-linecap': 'round' }))
    }
    inner.push(dots([c.w(cx, cy, zB + 0.4)], 1.5, '#5c452d'))
    out.push(`<g clip-path="url(#kd-hole-${id})">${inner.join('')}</g>`)
    const shade: P2[] = []

    for (let i = 0; i <= 10; i++) {
      const t = Math.PI * 1.05 + (i / 10) * Math.PI * 0.9

      shade.push(c.w(cx + R * 0.96 * Math.cos(t), cy + R * 0.96 * Math.sin(t), zTop + 0.4))
    }
    out.push(pl(shade, { 'stroke': '#f0d7b4', 'stroke-width': 1.4, 'opacity': 0.55, 'stroke-linecap': 'round' }))
  }

  return out.join('')
}

export interface DrillState {
  doorIn: number
  clamp: number
  headX: number
  headY: number
  tipZ: number
  spin: number
  depthA: number
  depthB: number
  drilling: boolean
  dust: number
}

export function drillState(local: number): DrillState {
  const doorIn = ease(range(local, 0, 0.12))
  const clamp = ease(range(local, 0.08, 0.16))
  const park = { x: 640, y: 120 }
  const a = DRILL_CUPS.c1
  const b = DRILL_CUPS.c2
  let hx = park.x
  let hy = park.y
  const m1 = ease(range(local, 0.12, 0.22))
  const m2 = ease(range(local, 0.42, 0.52))
  const ret = ease(range(local, 0.66, 0.76))

  if (local < 0.42) {
    hx = park.x + (a.x - park.x) * m1
    hy = park.y + (a.y - park.y) * m1
  }
  else if (local < 0.66) {
    hx = a.x + (b.x - a.x) * m2
    hy = a.y + (b.y - a.y) * m2
  }
  else {
    hx = b.x + (park.x - b.x) * ret
    hy = b.y + (park.y - b.y) * ret
  }
  const feed1 = ease(range(local, 0.24, 0.285)) - ease(range(local, 0.285, 0.345))
  const feed2 = ease(range(local, 0.52, 0.565)) - ease(range(local, 0.565, 0.63))
  const feed = Math.max(feed1, feed2)
  const depthA = ease(range(local, 0.24, 0.29)) * DRILL_CUPS.depth
  const depthB = ease(range(local, 0.52, 0.57)) * DRILL_CUPS.depth
  const drilling = feed1 > 0.02 || feed2 > 0.02
  const dust = Math.max(0, feed1) + Math.max(0, feed2)

  return {
    doorIn,
    clamp,
    headX: hx,
    headY: hy,
    tipZ: DRILL_CUPS.top + 30 - feed * 41,
    spin: local * 260,
    depthA,
    depthB,
    drilling,
    dust,
  }
}

export function drillSvg(local: number): string {
  const c = DC
  const s = drillState(local)
  const out: string[] = [kDefs()]
  const zTop = DRILL_CUPS.top
  const dx = -46 * (1 - s.doorIn)
  const x0 = DRILL_CUPS.doorX0 + dx
  const x1 = DRILL_CUPS.doorX1 + dx
  const y0 = DRILL_CUPS.doorY0
  const y1 = DRILL_CUPS.doorY1
  const z0 = 132

  out.push(`<rect x="0" y="0" width="1320" height="720" fill="url(#kd-wall)"/>`)
  for (let x = 40; x < 1320; x += 90)
    out.push(`<path d="M${x} 0 V720" stroke="${K.wallLine}" stroke-width="1" opacity=".55"/>`)
  out.push(poly([c.w(20, -10, 0), c.w(940, -10, 0), c.w(1000, 520, 0), c.w(-30, 520, 0)], { fill: '#3a2c1d', opacity: 0.12 }))
  // extraction duct backdrop
  out.push(pl([c.w(470, 235, 720), c.w(470, 235, 560), c.w(470, 235, 470)], { 'stroke': K.metalLine, 'stroke-width': 30, 'stroke-linejoin': 'round' }))
  out.push(pl([c.w(470, 235, 720), c.w(470, 235, 560), c.w(470, 235, 470)], { 'stroke': K.metalFront, 'stroke-width': 25, 'stroke-linejoin': 'round' }))
  out.push(pl([c.w(470, 230, 720), c.w(470, 230, 560), c.w(470, 230, 470)], { 'stroke': K.metalTop, 'stroke-width': 8, 'stroke-linejoin': 'round', 'opacity': 0.7 }))
  // base
  out.push(box(c, 30, 910, 10, 500, 0, 62, { top: K.graphTop, front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 1.1 }))
  for (const x of [60, 330, 610, 850])
    out.push(fY(c, x, x + 34, 14, 48, 500.4, '#2c2a26', '#454039', 0.9), dots([c.w(x + 12, 500.6, 30), c.w(x + 26, 500.6, 30)], 1.8, K.metalSide))
  out.push(fY(c, 60, 240, 16, 46, 500.6, '#34312c', '#57534c', 1), ln(c.w(74, 500.8, 38), c.w(170, 500.8, 38), { 'stroke': '#7c776d', 'stroke-width': 2 }), ln(c.w(74, 500.8, 32), c.w(140, 500.8, 32), { 'stroke': '#625d55', 'stroke-width': 1.6 }))
  // work table
  out.push(box(c, 80, 860, 30, 470, 62, 88, { top: 'url(#kd-metal-v)', front: K.graphFront, side: K.graphSide, line: K.ink, lw: 1.1 }))
  for (const gy of [80, 180, 380, 440])
    out.push(ln(c.w(120, gy, 88.3), c.w(820, gy, 88.3), { 'stroke': K.metalLine, 'stroke-width': 1.2, 'opacity': 0.6 }))
  // vacuum pods / support bars under door
  for (const py of [120, 240, 360]) {
    out.push(box(c, 132, 808, py - 12, py + 12, 88, 132, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.8 }))
    out.push(ln(c.w(140, py + 12.2, 104), c.w(800, py + 12.2, 104), { 'stroke': K.metalLine, 'stroke-width': 1, 'opacity': 0.5 }))
    out.push(dots([c.w(180, py + 12.4, 126), c.w(760, py + 12.4, 126)], 2.4, '#8f8c85'))
  }
  // door slab inner side up
  out.push(poly([c.w(x0, y0, zTop), c.w(x1, y0, zTop), c.w(x1, y1, zTop), c.w(x0, y1, zTop)], { 'fill': 'url(#kd-oak-in)', 'stroke': K.oakEdge, 'stroke-width': 1.3 }))
  for (let i = 1; i < 22; i++) {
    const gx = x0 + 8 + (i * (x1 - x0 - 16)) / 22 + (mul(i * 3.7) - 0.5) * 4

    out.push(ln(c.w(gx, y0 + 7, zTop + 0.25), c.w(gx + (mul(i * 5.1) - 0.5) * 4, y1 - 7, zTop + 0.25), { 'stroke': '#cbb28b', 'stroke-width': 1.2, 'opacity': 0.45, 'stroke-linecap': 'round' }))
  }
  out.push(poly([c.w(x0, y0, z0), c.w(x0, y1, z0), c.w(x0, y1, zTop), c.w(x0, y0, zTop)], { 'fill': K.oakSide, 'stroke': K.oakEdge, 'stroke-width': 1 }))
  out.push(poly([c.w(x0, y1, z0), c.w(x1, y1, z0), c.w(x1, y1, zTop), c.w(x0, y1, zTop)], { 'fill': 'url(#kd-oak)', 'stroke': K.oakEdge, 'stroke-width': 1.1 }))
  out.push(ln(c.w(x0 + 5, y1, zTop - 2), c.w(x1 - 5, y1, zTop - 2), { 'stroke': K.accent, 'stroke-width': 2.4, 'opacity': 0.9 }))
  out.push(ln(c.w(x0 + 5, y1, zTop - 4.6), c.w(x1 - 5, y1, zTop - 4.6), { 'stroke': K.accentDark, 'stroke-width': 1, 'opacity': 0.55 }))
  out.push(poly([c.w(x1, y0, z0), c.w(x1, y1, z0), c.w(x1, y1, zTop), c.w(x1, y0, zTop)], { 'fill': K.oakSide, 'stroke': K.oakEdge, 'stroke-width': 1 }))
  out.push(ln(c.w(x1, y0 + 5, zTop - 2), c.w(x1, y1 - 5, zTop - 2), { 'stroke': K.accent, 'stroke-width': 2.4, 'opacity': 0.9 }))
  out.push(ln(c.w(x1, y0 + 5, zTop - 4.6), c.w(x1, y1 - 5, zTop - 4.6), { 'stroke': K.accentDark, 'stroke-width': 1, 'opacity': 0.55 }))
  // cups
  out.push(drillCup(c, DRILL_CUPS.c1.x + dx, DRILL_CUPS.c1.y, zTop, DRILL_CUPS.r, s.depthA, '1'))
  out.push(drillCup(c, DRILL_CUPS.c2.x + dx, DRILL_CUPS.c2.y, zTop, DRILL_CUPS.r, s.depthB, '2'))
  if (s.depthA > 2) {
    out.push(poly(circleZ(c, DRILL_CUPS.c1.x + dx, DRILL_CUPS.c1.y, zTop + 0.5, DRILL_CUPS.r + 3, 24), { 'fill': 'none', 'stroke': K.accent, 'stroke-width': 1.8, 'opacity': 0.6, 'stroke-dasharray': '5 4' }))
  }
  if (s.depthB > 2)
    out.push(poly(circleZ(c, DRILL_CUPS.c2.x + dx, DRILL_CUPS.c2.y, zTop + 0.5, DRILL_CUPS.r + 3, 24), { 'fill': 'none', 'stroke': K.accent, 'stroke-width': 1.8, 'opacity': 0.6, 'stroke-dasharray': '5 4' }))
  // clamps
  for (const py of [150, 336]) {
    const cz = 214 - s.clamp * 54

    out.push(cylZ(c, 190, py, cz, cz + 34, 15, { body: 'url(#kd-drum-dark)', cap: K.graphTop, line: K.ink, lw: 1, n: 24 }))
    out.push(cylZ(c, 190, py, cz + 34, cz + 58, 7, { body: 'url(#kd-drum)', cap: K.metalTop, line: K.metalLine, lw: 0.9, n: 18 }))
    out.push(dots([c.w(190, py, cz - 0.2)], 10, '#33312c', 0.25))
  }
  for (const py of [150, 336]) {
    out.push(box(c, 800, 836, py - 16, py + 16, 88, 150, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.9 }))
    out.push(ln(c.w(806, py - 10, 100), c.w(830, py - 10, 138), { 'stroke': K.metalLine, 'stroke-width': 1.2, 'opacity': 0.6 }))
    out.push(ln(c.w(806, py + 10, 100), c.w(830, py + 10, 138), { 'stroke': K.metalLine, 'stroke-width': 1.2, 'opacity': 0.6 }))
  }
  // gantry columns + beam
  out.push(box(c, 96, 140, 180, 270, 62, 314, { top: K.graphTop, front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 1 }))
  out.push(box(c, 800, 844, 180, 270, 62, 314, { top: K.graphTop, front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 1 }))
  out.push(fY(c, 104, 132, 82, 104, 270.4, '#2f2d29', '#4f4b44', 0.8), fY(c, 104, 132, 128, 150, 270.4, '#2f2d29', '#4f4b44', 0.8))
  out.push(fY(c, 808, 836, 82, 104, 270.4, '#2f2d29', '#4f4b44', 0.8), fY(c, 808, 836, 128, 150, 270.4, '#2f2d29', '#4f4b44', 0.8))
  out.push(box(c, 84, 856, 186, 268, 300, 338, { top: K.graphTop, front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 1.1 }))
  out.push(fY(c, 100, 836, 310, 322, 268.5, '#2b2a26', '#57534c', 0.9))
  for (const x of [200, 430, 690]) {
    out.push(box(c, x, x + 56, 260, 272, 296, 304, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 0.8 }))
    out.push(dots([c.w(x + 12, 272.3, 300), c.w(x + 44, 272.3, 300)], 1.4, K.metalLine))
  }
  out.push(box(c, 60, 76, 300, 330, 320, 720, { top: K.metalTop, front: K.metalFront, side: K.metalSide, line: K.metalLine, lw: 1 }))
  // head
  const hx = s.headX + dx
  const hy = s.headY
  const tipZ = s.tipZ
  const carX0 = hx - 42
  const carX1 = hx + 42

  out.push(box(c, carX0, carX1, 190, 264, 304, 350, { top: K.graphTop, front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 1.1 }))
  out.push(fY(c, carX0 + 8, carX1 - 8, 310, 344, 264.4, '#2c2a26', '#4f4b44', 0.9))
  out.push(ln(c.w(carX0 + 14, 264.6, 337), c.w(carX1 - 14, 264.6, 337), { 'stroke': K.metalSide, 'stroke-width': 2 }))
  out.push(cylZ(c, hx, hy, tipZ + 54, 304, 15, { body: 'url(#kd-shaft)', cap: K.metalFront, line: K.metalLine, lw: 1, n: 24 }))
  out.push(ln(c.w(hx - 15, hy, tipZ + 70), c.w(hx - 15, hy, 300), { 'stroke': K.metalLine, 'stroke-width': 1.2, 'opacity': 0.55 }))
  const bodyZ0 = tipZ + 44

  out.push(box(c, hx - 42, hx + 42, hy - 36, hy + 36, bodyZ0, bodyZ0 + 58, { top: K.graphTop, front: 'url(#kd-graph-v)', side: K.graphSide, line: K.ink, lw: 1.1 }))
  out.push(fY(c, hx - 32, hx + 32, bodyZ0 + 12, bodyZ0 + 44, hy + 36.4, '#2c2a26', '#4f4b44', 0.9))
  out.push(ln(c.w(hx - 24, hy + 36.6, bodyZ0 + 36), c.w(hx + 2, hy + 36.6, bodyZ0 + 36), { 'stroke': '#7a756c', 'stroke-width': 2.2 }))
  out.push(ln(c.w(hx - 24, hy + 36.6, bodyZ0 + 29), c.w(hx + 14, hy + 36.6, bodyZ0 + 29), { 'stroke': '#5f5a52', 'stroke-width': 1.6 }))
  out.push(poly(circleZ(c, hx, hy, bodyZ0 + 24, 7, 16), { 'fill': K.accent, 'stroke': K.accentDark, 'stroke-width': 0.8, 'opacity': s.drilling ? 1 : 0.65 }))
  // spindle nose
  out.push(cylZ(c, hx, hy, bodyZ0 - 14, bodyZ0, 16, { body: 'url(#kd-drum)', cap: K.metalTop, line: K.metalLine, lw: 1, n: 24 }))
  for (let k = 0; k < 6; k++) {
    const a = s.spin + k * Math.PI / 3

    out.push(ln(c.w(hx + 14 * Math.cos(a), hy + 14 * Math.sin(a), bodyZ0 - 10), c.w(hx + 14 * Math.cos(a), hy + 14 * Math.sin(a), bodyZ0 - 2), { 'stroke': '#4d4a44', 'stroke-width': 2 }))
  }
  // bit
  out.push(cylZ(c, hx, hy, tipZ + 30, bodyZ0 - 14, 8, { body: 'url(#kd-shaft)', cap: K.metalTop, line: K.metalLine, lw: 0.9, n: 20 }))
  out.push(cylZ(c, hx, hy, tipZ, tipZ + 30, 7.5, { body: 'url(#kd-shaft)', cap: K.metalFront, line: K.metalLine, lw: 0.9, n: 20 }))
  for (let k = 0; k < 2; k++) {
    const a = s.spin * 2.2 + k * Math.PI
    const pA = c.w(hx + 8 * Math.cos(a), hy + 8 * Math.sin(a), tipZ + 2)
    const pB = c.w(hx + 8 * Math.cos(a + 0.8), hy + 8 * Math.sin(a + 0.8), tipZ + 26)

    out.push(ln(pA, pB, { 'stroke': K.graphFront, 'stroke-width': 2.2, 'stroke-linecap': 'round' }))
  }
  // dust
  if (s.dust > 0.03) {
    for (let i = 0; i < 9; i++) {
      const life = (s.spin * 0.09 + i * 0.31) % 1
      const ang = i * 1.7 + s.spin * 0.4
      const rr = 8 + 24 * life
      const p = c.w(hx + rr * Math.cos(ang), hy + rr * Math.sin(ang), zTop + 5 + 10 * Math.sin(life * Math.PI))

      out.push(`<circle cx="${p[0]}" cy="${p[1]}" r="${1.4 + (i % 3) * 0.6}" fill="${i % 2 ? K.speckL : K.core}" opacity="${r1(Math.min(1, s.dust * 2) * (1 - life) * 0.85)}"/>`)
    }
  }
  // hose from carriage to duct
  const h0 = c.w(hx, hy - 10, 350)
  const h1 = c.w(hx - 30, hy - 30, 430)
  const h2 = c.w(470, 235, 500)

  out.push(pl([h0, h1, h2], { 'stroke': '#4f4b44', 'stroke-width': 17, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }))
  out.push(pl([h0, h1, h2], { 'stroke': K.metalFront, 'stroke-width': 13, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }))
  for (let k = 0; k < 5; k++) {
    const t = k / 4
    const px = h0[0] + (h1[0] - h0[0]) * t + (h2[0] - h1[0]) * t * t
    const py = h0[1] + (h1[1] - h0[1]) * t + (h2[1] - h1[1]) * t * t

    out.push(`<circle cx="${r1(px)}" cy="${r1(py)}" r="8" fill="none" stroke="#4f4b44" stroke-width="1.2" opacity=".55"/>`)
  }
  out.push(cylZ(c, 470, 235, 460, 470, 19, { body: 'url(#kd-drum-dark)', cap: K.metalFront, line: K.ink, lw: 1, n: 22 }))
  // labels
  out.push(`<text x="58" y="58" font-size="18" font-family="IBM Plex Mono, monospace" fill="${K.metalLine}">СВЕРЛИЛЬНЫЙ ЦЕНТР · ДВЕРЦА ВНУТРЕННЕЙ СТОРОНОЙ ВВЕРХ</text>`)

  return out.join('')
}

export function drillFullSvg(local: number): string {
  return fullSvg(drillSvg(local))
}

export function cupCloseSvg(local: number): string {
  const s = drillState(local)
  const depth = Math.max(1, Math.max(s.depthA, s.depthB) / DRILL_CUPS.depth)
  const feed = Math.max(
    ease(range(local, 0.24, 0.285)) - ease(range(local, 0.285, 0.345)),
    ease(range(local, 0.52, 0.565)) - ease(range(local, 0.565, 0.63)),
  )
  const out: string[] = [kDefs()]

  out.push(`<rect x="0" y="0" width="440" height="300" rx="18" fill="#fbf8f2"/>`)
  out.push(`<rect x="0.8" y="0.8" width="438.4" height="298.4" rx="17.2" fill="none" stroke="#d9d0c4" stroke-width="1.6"/>`)
  out.push(`<text x="24" y="30" font-size="12.5" font-family="IBM Plex Mono, monospace" fill="#625c52">КРУПНЫЙ ПЛАН · УГЛУБЛЕНИЕ ПОД ПЕТЛЮ</text>`)
  const cx = 220
  const cy = 150
  const rx = 112
  const ry = 54
  const dp = Math.round(8 + depth * 10)

  out.push(`<defs><clipPath id="kd-cupcard-rim"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath></defs>`)
  out.push(`<rect x="24" y="48" width="392" height="188" rx="14" fill="#ecd9b8" stroke="#c8a97c" stroke-width="1.4"/>`)
  for (const gy of [66, 84, 104, 124, 146, 168, 190, 212]) {
    out.push(`<path d="M34 ${gy} H${r1(180 + (gy * 3) % 70)}" stroke="#d3b992" stroke-width="1.5" opacity=".55" stroke-linecap="round"/>`)
    out.push(`<path d="M${r1(250 + (gy * 2) % 60)} ${gy + 6} H406" stroke="#d3b992" stroke-width="1.5" opacity=".5" stroke-linecap="round"/>`)
  }
  out.push(`<ellipse cx="${cx}" cy="${cy + 7}" rx="${rx + 8}" ry="${ry + 7}" fill="#3a2c1d" opacity=".14"/>`)
  out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#5f4731"/>`)
  out.push(`<g clip-path="url(#kd-cupcard-rim)">`)
  out.push(`<ellipse cx="${cx}" cy="${cy + dp}" rx="${r1(rx * 0.72)}" ry="${r1(ry * 0.68)}" fill="#a5815a" stroke="#5c452d" stroke-width="1.6"/>`)
  for (let k = 1; k <= 4; k++) {
    const rr = 0.72 * (k / 4.6)

    out.push(`<ellipse cx="${cx}" cy="${cy + dp + 1}" rx="${r1(rx * rr)}" ry="${r1(ry * 0.68 * rr)}" fill="none" stroke="#8a6a44" stroke-width="1.4" opacity=".65" stroke-dasharray="${20 + k * 8} ${10 + k * 4}"/>`)
  }
  out.push(`<ellipse cx="${cx}" cy="${cy + dp + 1}" rx="8" ry="4" fill="#6f5336"/>`)
  out.push(`</g>`)
  out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${K.oakEdge}" stroke-width="2.4"/>`)
  out.push(`<path d="M${cx - rx * 0.98} ${cy - 7} A${rx} ${ry} 0 0 1 ${cx + rx * 0.98} ${cy - 7}" fill="none" stroke="#f2dcbd" stroke-width="2.6" opacity=".65" stroke-linecap="round"/>`)
  const tip = 92 + feed * 46
  const bodyTop = 44
  const fluteTop = Math.max(bodyTop + 6, tip - 24)

  out.push(`<rect x="${cx - 26}" y="${bodyTop}" width="52" height="${r1(fluteTop - bodyTop)}" rx="5" fill="url(#kd-shaft)" stroke="${K.metalLine}" stroke-width="1.6"/>`)
  out.push(`<path d="M${cx - 24} ${bodyTop + 6} V${r1(fluteTop - 4)}" stroke="#fff" stroke-width="3" opacity=".55" stroke-linecap="round"/>`)
  out.push(`<rect x="${cx - 22}" y="${r1(fluteTop)}" width="44" height="${r1(tip - fluteTop)}" rx="3" fill="url(#kd-shaft)" stroke="${K.metalLine}" stroke-width="1.6"/>`)
  for (let y = fluteTop + 5; y < tip - 3; y += 8)
    out.push(`<path d="M${cx - 22} ${r1(y)} H${cx + 22}" stroke="${K.graphFront}" stroke-width="2.6" opacity=".7"/>`)
  out.push(`<path d="M${cx - 22} ${r1(tip)} L${cx - 12} ${r1(tip + 8)} L${cx + 12} ${r1(tip + 8)} L${cx + 22} ${r1(tip)}" fill="${K.metalTop}" stroke="${K.metalLine}" stroke-width="1.6"/>`)
  if (feed > 0.08) {
    for (let i = 0; i < 8; i++) {
      const a = i * 1.3 + s.spin * 0.6
      const rr = 34 + 28 * ((s.spin * 0.12 + i * 0.27) % 1)
      const px = cx + rr * Math.cos(a)
      const py = cy - 24 + rr * 0.45 * Math.sin(a) - 16 * ((s.spin * 0.12 + i * 0.27) % 1)

      out.push(`<circle cx="${r1(px)}" cy="${r1(py)}" r="${1.8 + (i % 2)}" fill="${i % 2 ? K.speckL : K.core}" opacity="${r1(Math.min(1, feed * 1.6) * 0.85)}"/>`)
    }
  }
  out.push(`<text x="24" y="266" font-size="14.5" font-family="Inter Variable, sans-serif" fill="#24221e">Дно глухое: фреза не выходит на лицевую сторону</text>`)
  out.push(`<text x="24" y="286" font-size="12" font-family="IBM Plex Mono, monospace" fill="#625c52">чашка петли · глухое углубление</text>`)

  return fullSvg(out.join(''), '0 0 440 300')
}

export function drillTableSvg(local: number): string {
  const out: string[] = [kDefs()]
  const drop = ease(range(local, 0.82, 0.95))
  const seat = ease(range(local, 0.93, 0.985))

  out.push(`<rect x="0" y="0" width="1320" height="720" fill="url(#kd-wall)"/>`)
  out.push(`<text x="60" y="58" font-size="18" font-family="IBM Plex Mono, monospace" fill="${K.metalLine}">СБОРОЧНЫЙ СТОЛ · ЧАШКИ ПЕТЕЛЬ ВСТАЮТ В УГЛУБЛЕНИЯ</text>`)
  out.push(`<rect x="140" y="120" width="1040" height="540" rx="12" fill="#d8d3c9" stroke="#a9a399" stroke-width="2"/>`)
  for (let i = 0; i < 18; i++)
    out.push(`<path d="M${160 + i * 56} ${130} V${650}" stroke="#cbc5ba" stroke-width="1.2" opacity=".7"/>`)
  out.push(`<rect x="150" y="132" width="1020" height="516" rx="8" fill="none" stroke="#b9b2a6" stroke-width="1.2" stroke-dasharray="8 8"/>`)
  const dx0 = 330
  const dx1 = 990
  const dy0 = 186
  const dy1 = 616

  out.push(`<rect x="${dx0 + 12}" y="${dy0 + 16}" width="${dx1 - dx0}" height="${dy1 - dy0}" rx="4" fill="#3a2c1d" opacity=".14"/>`)
  out.push(`<rect x="${dx0}" y="${dy0}" width="${dx1 - dx0}" height="${dy1 - dy0}" rx="3" fill="url(#kd-oak-in)" stroke="${K.oakEdge}" stroke-width="2.2"/>`)
  for (let i = 1; i < 26; i++) {
    const gy = dy0 + 10 + (i * (dy1 - dy0 - 20)) / 26 + (mul(i * 3.1) - 0.5) * 5

    out.push(`<path d="M${dx0 + 10} ${r1(gy)} H${dx1 - 10}" stroke="#cbb28b" stroke-width="1.4" opacity=".42" stroke-linecap="round"/>`)
  }
  for (const [hx, hy] of [[520, 252], [800, 252]] as [number, number][]) {
    const inCup = drop > 0.02
    const dyy = -(1 - drop) * 118

    // recess
    out.push(`<circle cx="${hx}" cy="${hy}" r="38" fill="#6d5336" stroke="${K.oakEdge}" stroke-width="2"/>`)
    out.push(`<circle cx="${hx}" cy="${hy + 4}" r="30" fill="#a5815a" stroke="#5c452d" stroke-width="1.5"/>`)
    for (let k = 1; k <= 3; k++)
      out.push(`<circle cx="${hx}" cy="${hy + 4}" r="${7 * k}" fill="none" stroke="#8a6a44" stroke-width="1.1" opacity=".6" stroke-dasharray="${11 + k * 5} ${7 + k * 3}"/>`)
    // arm of hinge (extends toward top edge of door, beyond its edge)
    out.push(`<rect x="${hx - 15}" y="${hy - 116 + dyy}" width="30" height="90" rx="7" fill="#c9c6bf" stroke="${K.metalLine}" stroke-width="1.8"/>`)
    out.push(`<rect x="${hx - 9}" y="${hy - 110 + dyy}" width="18" height="64" rx="3.5" fill="#e3e0d9" stroke="${K.metalLine}" stroke-width="1.1"/>`)
    out.push(`<circle cx="${hx}" cy="${hy - 101 + dyy}" r="9.5" fill="url(#kd-drum)" stroke="${K.metalLine}" stroke-width="1.4"/>`)
    out.push(`<circle cx="${hx}" cy="${hy - 101 + dyy}" r="3.4" fill="${K.graphFront}"/>`)
    // cup
    out.push(`<ellipse cx="${hx}" cy="${hy + 3 + dyy + 15}" rx="31" ry="29" fill="#3a2c1d" opacity="${r1(inCup ? 0.18 * (1 - drop * 0.6) : 0)}"/>`)
    out.push(`<circle cx="${hx}" cy="${hy + dyy}" r="30" fill="url(#kd-cup)" stroke="${K.metalLine}" stroke-width="2.2"/>`)
    out.push(`<circle cx="${hx}" cy="${hy + dyy}" r="22" fill="none" stroke="#6e6a62" stroke-width="1.4" opacity=".7"/>`)
    out.push(`<circle cx="${hx}" cy="${hy + dyy}" r="7.5" fill="#8f8c85" stroke="${K.metalLine}" stroke-width="1.1"/>`)
    out.push(`<circle cx="${hx - 15}" cy="${hy + dyy - 13}" r="3.4" fill="${K.graphFront}" opacity=".7"/>`)
    out.push(`<circle cx="${hx + 16}" cy="${hy + dyy - 10}" r="3.4" fill="${K.graphFront}" opacity=".7"/>`)
    if (seat > 0.6) {
      out.push(`<circle cx="${hx}" cy="${hy}" r="30" fill="none" stroke="${K.accent}" stroke-width="2.6" opacity="${r1((seat - 0.6) * 2.2)}"/>`)
      out.push(`<circle cx="${hx}" cy="${hy + 3}" r="33" fill="none" stroke="${K.accentHi}" stroke-width="1.4" stroke-dasharray="5 5" opacity="${r1((seat - 0.6) * 1.8)}"/>`)
    }
  }
  out.push(`<text x="660" y="674" text-anchor="middle" font-size="16" font-family="Inter Variable, sans-serif" fill="#625c52">Обе чашки сидят в углублениях на одной стороне дверцы - стороне петель</text>`)

  return fullSvg(out.join(''))
}

// ---------------------------------------------------------------------------
// Installation helpers
// ---------------------------------------------------------------------------

export function installState(local: number): {
  doorOpen: number
  zoom: number
  focusX: number
  focusY: number
  contour: number
  pulse: number
} {
  const hingeFocus = KC.w(234, 152, 176)
  const closeUpZoom = 2.45
  const closeStart = 0.57
  const closeEnd = 0.84
  const zt = ease(range(local, closeStart, closeEnd))
  const zoom = closeUpZoom + (1 - closeUpZoom) * zt
  const focusX = hingeFocus[0] + (660 - hingeFocus[0]) * zt
  const focusY = hingeFocus[1] + (360 - hingeFocus[1]) * zt
  let doorOpen = 82

  if (local >= 0.16)
    doorOpen = 82 * (1 - ease(range(local, 0.16, 0.56)))
  const contour = ease(range(local, 0.64, 0.86))
  const pulse = Math.max(0, Math.sin(clamp01(range(local, 0.82, 0.97)) * Math.PI))

  return { doorOpen, zoom, focusX, focusY, contour, pulse }
}

export function installSvg(local: number): string {
  const st = installState(local)
  const transform = `translate(660 360) scale(${Math.round(st.zoom * 1000) / 1000}) translate(${-r1(st.focusX)} ${-r1(st.focusY)})`
  const inner = kitchenSvg({
    contour: st.contour,
    doorOpen: st.doorOpen,
    highlight: st.contour > 0.001,
    hinges: true,
    hingeDetail: true,
    contourPulse: st.pulse,
  })

  return fullSvg(`${kDefs()}<g transform="${transform}">${inner.replace(kDefs(), '')}</g>`)
}

export function kitchenFull(o: KitchenOpts): string {
  return fullSvg(kitchenSvg(o))
}

export function perimeterCardSvg(): string {
  const out: string[] = [kDefs()]

  out.push(`<rect x="0" y="0" width="340" height="240" rx="18" fill="#fbf8f2"/>`)
  out.push(`<rect x="0.8" y="0.8" width="338.4" height="238.4" rx="17.2" fill="none" stroke="#d9d0c4" stroke-width="1.6"/>`)
  out.push(`<text x="22" y="32" font-size="12.5" font-family="IBM Plex Mono, monospace" fill="#625c52">ДВЕРЦА ПОСЛЕ КРОМКИ</text>`)
  const dx = 62
  const dy = 54
  const dw = 86
  const dh = 132

  out.push(`<rect x="${dx + 5}" y="${dy + 7}" width="${dw}" height="${dh}" rx="3" fill="#3a2c1d" opacity=".14"/>`)
  out.push(`<rect x="${dx}" y="${dy}" width="${dw}" height="${dh}" rx="2.5" fill="url(#kd-oak)" stroke="${K.oakEdge}" stroke-width="1.4"/>`)
  for (let i = 1; i < 9; i++)
    out.push(`<path d="M${dx + (i * dw) / 9} ${dy + 5} V${dy + dh - 5}" stroke="${K.grain}" stroke-width="1.3" opacity=".45" stroke-linecap="round"/>`)
  out.push(`<rect x="${dx - 4}" y="${dy - 4}" width="${dw + 8}" height="${dh + 8}" rx="7" fill="none" stroke="${K.oakEdge}" stroke-width="8.4"/>`)
  out.push(`<rect x="${dx - 4}" y="${dy - 4}" width="${dw + 8}" height="${dh + 8}" rx="7" fill="none" stroke="#e8c59c" stroke-width="6.2"/>`)
  out.push(`<rect x="${dx - 1}" y="${dy - 1}" width="${dw + 2}" height="${dh + 2}" rx="5" fill="none" stroke="#f6dfbf" stroke-width="1.2" opacity=".7"/>`)
  out.push(`<text x="176" y="92" font-size="15" font-family="Inter Variable, sans-serif" font-weight="600" fill="#24221e">Кромка</text>`)
  out.push(`<text x="176" y="112" font-size="15" font-family="Inter Variable, sans-serif" font-weight="600" fill="#24221e">по периметру</text>`)
  out.push(`<text x="176" y="136" font-size="13" font-family="Inter Variable, sans-serif" fill="#625c52">в цвет фасада</text>`)
  out.push(`<text x="176" y="154" font-size="13" font-family="Inter Variable, sans-serif" fill="#625c52">4 стороны</text>`)
  out.push(`<path d="M176 168 H308" stroke="#d9d0c4" stroke-width="1.4"/>`)
  out.push(`<circle cx="182" cy="184" r="5" fill="${K.oak}" stroke="${K.oakEdge}" stroke-width="1.2"/>`)
  out.push(`<text x="193" y="188" font-size="12.5" font-family="Inter Variable, sans-serif" fill="#24221e">кромка в цвет фасада</text>`)
  out.push(`<text x="176" y="214" font-size="11.5" font-family="IBM Plex Mono, monospace" fill="#625c52">один край - в кадре</text>`)

  return fullSvg(out.join(''), '0 0 340 240')
}

export function kitchenIntroSvg(contour: number): string {
  return kitchenFullSvg({ contour, doorOpen: 0, highlight: contour > 0.001, hinges: false })
}

export function kitchenFinalSvg(doorOpenDeg: number): string {
  const open = doorOpenDeg > 1

  return kitchenFullSvg({ contour: open ? 0 : 1, doorOpen: doorOpenDeg, highlight: !open, hinges: open })
}

export function wrapSvg(inner: string, viewBox = '0 0 1320 720'): string {
  return fullSvg(inner, viewBox)
}

export function cutFullSvg(local: number): string {
  return fullSvg(cut3dSvg(local))
}

export function hingeCardSvg(local: number): string {
  const connect = ease(range(local, 0.03, 0.2))
  const shut = ease(range(local, 0.16, 0.56))
  const tilt = (1 - shut) * 14 - 4
  const out: string[] = [kDefs()]

  out.push(`<rect x="0" y="0" width="440" height="300" rx="18" fill="#fbf8f2"/>`)
  out.push(`<rect x="0.8" y="0.8" width="438.4" height="298.4" rx="17.2" fill="none" stroke="#d9d0c4" stroke-width="1.6"/>`)
  out.push(`<text x="24" y="32" font-size="12.5" font-family="IBM Plex Mono, monospace" fill="#625c52">КРУПНЫЙ ПЛАН · ПЕТЛЯ НА БОКОВИНЕ</text>`)
  out.push(`<rect x="22" y="48" width="96" height="220" fill="#e3cdae" stroke="${K.oakEdge}" stroke-width="1.6"/>`)
  for (let i = 1; i < 7; i++)
    out.push(`<path d="M${22 + i * 13} 54 V262" stroke="${K.grain}" stroke-width="1.3" opacity=".4"/>`)
  out.push(`<rect x="118" y="48" width="16" height="220" fill="${K.oak}" stroke="${K.oakEdge}" stroke-width="1.6"/>`)
  const plateDx = (1 - connect) * 14

  out.push(`<g transform="translate(${-r1(plateDx)} 0)">`)
  out.push(`<rect x="62" y="102" width="70" height="118" rx="10" fill="url(#kd-cup)" stroke="${K.metalLine}" stroke-width="2"/>`)
  out.push(`<rect x="72" y="112" width="50" height="98" rx="6" fill="none" stroke="#8a8780" stroke-width="1.4"/>`)
  out.push(`<circle cx="88" cy="126" r="6.5" fill="#7b7872" stroke="${K.metalLine}" stroke-width="1.2"/><path d="M84 126 H92 M88 122 V130" stroke="#d6d3cc" stroke-width="1.4"/>`)
  out.push(`<circle cx="88" cy="196" r="6.5" fill="#7b7872" stroke="${K.metalLine}" stroke-width="1.2"/><path d="M84 196 H92 M88 192 V200" stroke="#d6d3cc" stroke-width="1.4"/>`)
  out.push(`</g>`)
  const kx = 188
  const ky = 148 + tilt

  out.push(`<path d="M118 138 L${kx - 8} ${r1(ky - 9)} L${kx - 8} ${r1(ky + 9)} L118 162 Z" fill="url(#kd-drum)" stroke="${K.metalLine}" stroke-width="1.8" stroke-linejoin="round"/>`)
  out.push(`<path d="M${kx + 8} ${r1(ky - 8)} L256 136 L256 158 L${kx + 8} ${r1(ky + 8)} Z" fill="url(#kd-drum)" stroke="${K.metalLine}" stroke-width="1.8" stroke-linejoin="round"/>`)
  out.push(`<circle cx="${kx}" cy="${r1(ky)}" r="16" fill="url(#kd-drum-dark)" stroke="${K.metalLine}" stroke-width="2"/>`)
  out.push(`<circle cx="${kx}" cy="${r1(ky)}" r="5" fill="${K.metalFront}" stroke="${K.metalLine}" stroke-width="1"/>`)
  if (connect > 0.05 && shut < 0.98) {
    const a = Math.max(0, Math.sin(Math.min(1, connect) * Math.PI)) * (1 - shut * 0.7)

    out.push(`<circle cx="${kx}" cy="${r1(ky)}" r="24" fill="none" stroke="${K.accent}" stroke-width="2.6" opacity="${r1(a)}" stroke-dasharray="7 6"/>`)
  }
  out.push(`<rect x="278" y="48" width="70" height="220" fill="url(#kd-oak-in)" stroke="${K.oakEdge}" stroke-width="1.6"/>`)
  for (let i = 1; i < 5; i++)
    out.push(`<path d="M${278 + i * 14} 54 V262" stroke="#cbb28b" stroke-width="1.2" opacity=".45"/>`)
  out.push(`<rect x="348" y="48" width="16" height="220" fill="${K.oak}" stroke="${K.oakEdge}" stroke-width="1.6"/>`)
  out.push(`<circle cx="296" cy="148" r="40" fill="#6d5336" stroke="${K.oakEdge}" stroke-width="2.2"/>`)
  out.push(`<circle cx="296" cy="148" r="31" fill="url(#kd-cup)" stroke="${K.metalLine}" stroke-width="2"/>`)
  out.push(`<circle cx="296" cy="148" r="21" fill="none" stroke="#6e6a62" stroke-width="1.6" opacity=".7"/>`)
  out.push(`<circle cx="296" cy="148" r="8" fill="#8f8c85" stroke="${K.metalLine}" stroke-width="1.2"/>`)
  out.push(`<circle cx="282" cy="132" r="4" fill="${K.graphFront}" opacity=".7"/><circle cx="310" cy="132" r="4" fill="${K.graphFront}" opacity=".7"/>`)
  if (connect > 0.12)
    out.push(`<circle cx="296" cy="148" r="38" fill="none" stroke="${K.accent}" stroke-width="2.4" opacity="${r1(connect * (1 - shut * 0.6))}" stroke-dasharray="6 6"/>`)
  out.push(`<path d="M70 250 L96 250 L98 222" fill="none" stroke="${K.metalLine}" stroke-width="1.4"/>`)
  out.push(`<circle cx="98" cy="222" r="2.2" fill="${K.metalLine}"/>`)
  out.push(`<text x="30" y="276" font-size="12.5" font-family="Inter Variable, sans-serif" fill="#24221e">ответная планка</text>`)
  out.push(`<path d="M300 240 L300 184" fill="none" stroke="${K.metalLine}" stroke-width="1.4"/>`)
  out.push(`<circle cx="300" cy="184" r="2.2" fill="${K.metalLine}"/>`)
  out.push(`<text x="318" y="276" font-size="12.5" font-family="Inter Variable, sans-serif" fill="#24221e">чашка петли</text>`)
  out.push(`<text x="216" y="288" text-anchor="middle" font-size="11.5" font-family="IBM Plex Mono, monospace" fill="#625c52">${connect < 0.95 ? 'петля входит в зацепление' : shut < 0.9 ? 'дверца поворачивается' : 'петля закреплена'}</text>`)

  return fullSvg(out.join(''), '0 0 440 300')
}
