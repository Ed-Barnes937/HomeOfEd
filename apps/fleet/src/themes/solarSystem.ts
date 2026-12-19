import type { Owner } from '../game/game.ts'
import { drawGlove } from '../hints/drawGlove.ts'
import sheetUrl from './art/planets-sheet.webp'
import { loadPlanetArt, type PlanetArt } from './planetSheet.ts'
import type {
  JourneyStopLook,
  PlanetColours,
  PlanetLook,
  ReadoutLook,
  Theme,
  ToughStopLook,
} from './theme.ts'

const TAU = Math.PI * 2
const TOP = -Math.PI / 2
const SPACE = '#070a14'
const INK = '#ffffff'
const BADGE = 'rgba(6, 8, 16, 0.72)'
const TEXT_HALO = 'rgba(6, 8, 16, 0.9)'
const PANEL = 'rgba(14, 18, 32, 0.92)'
const EDGE = '#f2d7a6'
const SURFACE = '#8a7458'
const BRIGHTEST_SURFACE = '#d8c8a8'
const DIM = '#060810'
const DIM_ALPHA = 0.7
const RIM_TINT = { from: 0.62, alpha: 0.75, mean: 0.25 }
const RINGED_CELLS = new Set([9, 14])
const RING = 'rgba(222, 204, 168, 0.55)'

const colours: Record<Owner, string> = { you: '#3a96ec', foe: '#ff7a45', neutral: '#9a948a' }

function over(below: string, above: string, alpha: number) {
  const channel = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16)
  const mixed = [1, 3, 5].map((at) =>
    Math.round(channel(below, at) * (1 - alpha) + channel(above, at) * alpha),
  )
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`
}

const tinted = (owner: Owner) =>
  owner === 'neutral' ? BRIGHTEST_SURFACE : over(BRIGHTEST_SURFACE, colours[owner], RIM_TINT.mean)

const planetColours: PlanetColours = {
  background: SPACE,
  fill: {
    you: over(tinted('you'), DIM, DIM_ALPHA),
    foe: over(tinted('foe'), DIM, DIM_ALPHA),
    neutral: over(tinted('neutral'), DIM, DIM_ALPHA),
  },
  pick: '#ffffff',
  sliceLine: { core: '#0a0c16', halo: '#ffffff' },
}

let art: PlanetArt | null = null
let artLoad: Promise<void> | null = null

function loadArt(): Promise<void> {
  artLoad ??=
    typeof Image === 'undefined'
      ? Promise.resolve()
      : loadPlanetArt(sheetUrl).then(
          (loaded) => {
            art = loaded
          },
          (error: unknown) => console.error('fleet: the planet sheet was refused', error),
        )
  return artLoad
}

const CELL_ORDER = [2, 7, 9, 12, 1, 10, 14, 4, 8, 13, 0, 11, 5, 15, 3, 6]
const cellFor = (id: number) => CELL_ORDER[id % CELL_ORDER.length]!

const STARS_PER_PX = 1 / 9000
const stars = starField(260, 11)

function starField(count: number, seed: number) {
  let state = seed
  const next = () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return Array.from({ length: count }, () => ({
    x: next(),
    y: next(),
    radius: 0.4 + next() ** 5 * 0.9,
    alpha: 0.15 + next() * 0.45,
  }))
}

const sizeOf = (unit: number) => Math.min(1.5, Math.max(0.7, unit))
const font = (px: number) => `800 ${px}px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`

function sector(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  a0: number,
  a1: number,
) {
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.arc(x, y, r, a0, a1)
  ctx.closePath()
}

function haloText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, px: number) {
  ctx.font = font(px)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = TEXT_HALO
  ctx.lineWidth = 4
  ctx.strokeText(text, x, y)
  ctx.fillStyle = INK
  ctx.fillText(text, x, y)
}

function badge(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, px: number) {
  ctx.font = font(px)
  const width = Math.max(px * 1.4, ctx.measureText(text).width + px * 0.7)
  const height = px * 1.36
  ctx.fillStyle = BADGE
  ctx.beginPath()
  ctx.roundRect(x - width / 2, y - height / 2, width, height, height / 2)
  ctx.fill()
  ctx.fillStyle = INK
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y + px * 0.04)
}

function rocket(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath()
  ctx.moveTo(s, 0)
  ctx.quadraticCurveTo(0.45 * s, -0.42 * s, -0.45 * s, -0.3 * s)
  ctx.lineTo(-0.85 * s, -0.68 * s)
  ctx.lineTo(-0.7 * s, 0)
  ctx.lineTo(-0.85 * s, 0.68 * s)
  ctx.lineTo(-0.45 * s, 0.3 * s)
  ctx.quadraticCurveTo(0.45 * s, 0.42 * s, s, 0)
  ctx.closePath()
}

function ring(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(-0.38)
  ctx.beginPath()
  ctx.ellipse(0, 0, r * 1.78, r * 0.46, 0, 0, TAU)
  ctx.ellipse(0, 0, r * 1.3, r * 0.3, 0, 0, TAU, true)
  ctx.fillStyle = RING
  ctx.fill('evenodd')
  ctx.restore()
}

function surface(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, cell: number) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  if (art) {
    const disc = art.discs[cell]!
    ctx.clip()
    ctx.drawImage(
      art.image,
      disc.x - disc.radius,
      disc.y - disc.radius,
      disc.radius * 2,
      disc.radius * 2,
      x - r,
      y - r,
      r * 2,
      r * 2,
    )
  } else {
    ctx.fillStyle = SURFACE
    ctx.fill()
  }
  ctx.restore()
}

function rimTint(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, owner: Owner) {
  if (owner === 'neutral') return
  const gradient = ctx.createRadialGradient(x, y, r * RIM_TINT.from, x, y, r)
  gradient.addColorStop(0, `${colours[owner]}00`)
  gradient.addColorStop(1, `${colours[owner]}${Math.round(RIM_TINT.alpha * 255).toString(16)}`)
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()
}

function body(ctx: CanvasRenderingContext2D, p: PlanetLook) {
  const cell = cellFor(p.id ?? 0)
  if (RINGED_CELLS.has(cell)) ring(ctx, p.x, p.y, p.radius)
  surface(ctx, p.x, p.y, p.radius, cell)
  rimTint(ctx, p.x, p.y, p.radius, p.owner)
}

function outline(ctx: CanvasRenderingContext2D, p: PlanetLook, s: number) {
  const style = solarSystem.outlines[p.owner]
  if (style === 'none') return
  ctx.save()
  ctx.lineWidth = 3 * s
  ctx.strokeStyle = colours[p.owner]
  if (style === 'dashed') ctx.setLineDash([9 * s, 7 * s])
  ctx.beginPath()
  ctx.arc(p.x, p.y, p.radius + 5 * s, 0, TAU)
  ctx.stroke()
  ctx.restore()
}

function sunlitHalo(ctx: CanvasRenderingContext2D, p: PlanetLook, s: number) {
  if (!p.full) return
  ctx.save()
  ctx.globalAlpha = p.full.reducedMotion ? 0.8 : 0.25 + 0.65 * p.full.pulse
  ctx.strokeStyle = EDGE
  ctx.shadowColor = EDGE
  ctx.shadowBlur = 16 * s
  ctx.lineWidth = 4 * s
  ctx.beginPath()
  ctx.arc(p.x, p.y, p.radius + 11 * s, 0, TAU)
  ctx.stroke()
  ctx.restore()
}

function sliceLines(
  ctx: CanvasRenderingContext2D,
  p: PlanetLook,
  angles: readonly number[],
  s: number,
) {
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (const angle of angles) {
    ctx.moveTo(p.x, p.y)
    ctx.lineTo(p.x + Math.cos(angle) * p.radius, p.y + Math.sin(angle) * p.radius)
  }
  ctx.strokeStyle = planetColours.sliceLine.halo
  ctx.lineWidth = 4 * s
  ctx.stroke()
  ctx.strokeStyle = planetColours.sliceLine.core
  ctx.lineWidth = 1.8 * s
  ctx.stroke()
}

const JOURNEY_STOP = 17
const LOCK_INK = 'rgba(232, 226, 214, 0.9)'
const SUN = { core: '#fff1c4', glow: 'rgba(255, 196, 110, 0.55)' }

function journeyPath(ctx: CanvasRenderingContext2D, stops: readonly JourneyStopLook[]) {
  ctx.save()
  ctx.lineCap = 'round'
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i]!
    const b = stops[i + 1]!
    const k = a.radius / JOURNEY_STOP
    const done = a.state === 'done'
    const bend = (i % 2 ? 14 : -14) * k
    const across = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2
    ctx.strokeStyle = done ? colours.you : 'rgba(255, 240, 214, 0.3)'
    ctx.lineWidth = (done ? 3 : 2) * k
    ctx.setLineDash(done ? [] : [2 * k, 7 * k])
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.quadraticCurveTo(
      (a.x + b.x) / 2 + Math.cos(across) * bend,
      (a.y + b.y) / 2 + Math.sin(across) * bend,
      b.x,
      b.y,
    )
    ctx.stroke()
  }
  ctx.restore()
}

function padlock(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, k: number) {
  ctx.save()
  ctx.strokeStyle = LOCK_INK
  ctx.fillStyle = LOCK_INK
  ctx.lineWidth = 2.2 * k
  ctx.beginPath()
  ctx.arc(x, y - size * 0.15, size * 0.32, Math.PI, 0)
  ctx.moveTo(x - size * 0.32, y - size * 0.15)
  ctx.lineTo(x - size * 0.32, y + 0.05 * size)
  ctx.moveTo(x + size * 0.32, y - size * 0.15)
  ctx.lineTo(x + size * 0.32, y + 0.05 * size)
  ctx.stroke()
  ctx.beginPath()
  ctx.roundRect(x - size * 0.48, y, size * 0.96, size * 0.7, size * 0.12)
  ctx.fill()
  ctx.restore()
}

function sun(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, lit: boolean) {
  ctx.save()
  ctx.globalAlpha = lit ? 1 : 0.4
  const glow = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 1.6)
  glow.addColorStop(0, SUN.glow)
  glow.addColorStop(1, 'rgba(255, 170, 80, 0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(x, y, r * 1.6, 0, TAU)
  ctx.fill()
  ctx.fillStyle = SUN.core
  ctx.beginPath()
  ctx.arc(x, y, r * 0.85, 0, TAU)
  ctx.fill()
  ctx.restore()
}

function journeyStop(ctx: CanvasRenderingContext2D, stop: JourneyStopLook, index: number) {
  const k = stop.radius / JOURNEY_STOP
  const { x, y, radius } = stop
  if (stop.sandbox) {
    sun(ctx, x, y, radius * 1.2, stop.state !== 'locked')
  } else {
    surface(ctx, x, y, radius, cellFor(index))
    if (stop.state === 'done') {
      rimTint(ctx, x, y, radius, 'you')
      ctx.lineWidth = 3 * k
      ctx.strokeStyle = colours.you
      ctx.beginPath()
      ctx.arc(x, y, radius + 4 * k, 0, TAU)
      ctx.stroke()
    } else if (stop.state === 'next') {
      ctx.lineWidth = 3 * k
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'
      ctx.beginPath()
      ctx.arc(x, y, radius + 7 * k, 0, TAU)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
      ctx.beginPath()
      ctx.arc(x, y, radius + 14 * k, 0, TAU)
      ctx.stroke()
    } else {
      ctx.fillStyle = 'rgba(7, 10, 20, 0.62)'
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, TAU)
      ctx.fill()
    }
  }
  if (stop.state === 'locked') padlock(ctx, x, y - 2 * k, 15 * k, k)
}

const MOON = { face: '#d8d2c6', crater: 'rgba(120, 112, 100, 0.55)' }
const CRATERS = [
  [-0.35, -0.25, 0.28],
  [0.3, 0.3, 0.22],
  [0.32, -0.38, 0.14],
] as const

function toughStop(ctx: CanvasRenderingContext2D, tough: ToughStopLook) {
  const k = tough.radius / JOURNEY_STOP
  const { x, y, radius } = tough
  ctx.fillStyle = MOON.face
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, TAU)
  ctx.fill()
  ctx.fillStyle = MOON.crater
  for (const [cx, cy, cr] of CRATERS) {
    ctx.beginPath()
    ctx.arc(x + cx * radius, y + cy * radius, cr * radius, 0, TAU)
    ctx.fill()
  }
  ctx.lineWidth = 3 * k
  if (tough.state === 'done') {
    rimTint(ctx, x, y, radius, 'you')
    ctx.strokeStyle = colours.you
  } else {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'
  }
  ctx.beginPath()
  ctx.arc(x, y, radius + 5 * k, 0, TAU)
  ctx.stroke()
}

export const solarSystem: Theme = {
  name: 'Solar system',
  journeyName: 'solar system',
  outlines: { you: 'solid', foe: 'dashed', neutral: 'none' },
  colours,
  planetColours,
  sounds: {
    launch: [{ wave: 'triangle', from: 180, to: 460, start: 0, duration: 0.3, gain: 0.28 }],
    arrival: [
      { wave: 'sine', from: 330, to: 196, start: 0, duration: 0.16, gain: 0.22 },
      { wave: 'sine', from: 494, to: 494, start: 0.05, duration: 0.14, gain: 0.1 },
    ],
    capture: [
      { wave: 'sine', from: 392, to: 392, start: 0, duration: 0.3, gain: 0.14 },
      { wave: 'sine', from: 587, to: 587, start: 0.1, duration: 0.3, gain: 0.14 },
      { wave: 'sine', from: 784, to: 784, start: 0.2, duration: 0.36, gain: 0.14 },
    ],
  },
  tokens: {
    '--fleet-background': SPACE,
    '--fleet-you': colours.you,
    '--fleet-foe': colours.foe,
    '--fleet-ink': INK,
    '--fleet-panel': PANEL,
    '--fleet-panel-edge': EDGE,
    '--fleet-font': 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif',
  },

  get ready() {
    return loadArt()
  },

  drawBackground(ctx, width, height) {
    void loadArt()
    ctx.fillStyle = SPACE
    ctx.fillRect(0, 0, width, height)
    const reach = Math.max(260, Math.min(width, height) * 0.45)
    const glow = ctx.createRadialGradient(-40, -60, 10, -40, -60, reach)
    glow.addColorStop(0, 'rgba(255, 228, 176, 0.5)')
    glow.addColorStop(0.2, 'rgba(255, 196, 120, 0.22)')
    glow.addColorStop(1, 'rgba(255, 170, 80, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, reach, reach)
    const shown = Math.min(stars.length, Math.round(width * height * STARS_PER_PX))
    for (const star of stars.slice(0, shown)) {
      ctx.fillStyle = `rgba(255, 248, 236, ${star.alpha})`
      ctx.beginPath()
      ctx.arc(star.x * width, star.y * height, star.radius, 0, TAU)
      ctx.fill()
    }
  },

  drawJourney(ctx, stops) {
    journeyPath(ctx, stops)
    stops.forEach((stop, i) => journeyStop(ctx, stop, i))
    for (const { tough } of stops) if (tough) toughStop(ctx, tough)
  },

  drawHint(ctx, hand) {
    drawGlove(ctx, hand)
  },

  drawPlanet(ctx, p, unit) {
    const s = sizeOf(unit)
    body(ctx, p)
    outline(ctx, p, s)
    sunlitHalo(ctx, p, s)
    if (p.ships !== null) badge(ctx, String(p.ships), p.x, p.y, Math.max(12, p.radius * 0.45))
  },

  drawSelectedPlanet(ctx, p, unit) {
    const s = sizeOf(unit)
    const span = TAU / p.cut
    body(ctx, p)
    ctx.fillStyle = `${DIM}${Math.round(DIM_ALPHA * 255).toString(16)}`
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.radius, 0, TAU)
    ctx.fill()
    ctx.fillStyle = planetColours.pick
    for (const i of p.pick) {
      sector(ctx, p.x, p.y, p.radius, TOP + i * span, TOP + (i + 1) * span)
      ctx.fill()
    }
    const lines = Array.from({ length: p.cut }, (_, i) => TOP + i * span)
    sliceLines(ctx, p, lines, s)
    outline(ctx, p, s)
    sunlitHalo(ctx, p, s)
    badge(ctx, String(p.ships), p.x, p.y + p.radius + 22 * s, 16 * s)
  },

  drawFleet(ctx, f, unit) {
    const s = sizeOf(unit)
    const cos = Math.cos(f.heading)
    const sin = Math.sin(f.heading)
    for (const [dx, dy] of [
      [0, 0],
      [-15, -10],
      [-15, 10],
    ] as const) {
      ctx.save()
      ctx.translate(f.x + (dx * cos - dy * sin) * s, f.y + (dx * sin + dy * cos) * s)
      ctx.rotate(f.heading)
      rocket(ctx, 9 * s)
      ctx.fillStyle = colours[f.owner]
      ctx.fill()
      ctx.strokeStyle = 'rgba(255, 248, 236, 0.85)'
      ctx.lineWidth = 1.2 * s
      ctx.stroke()
      ctx.restore()
    }
    if (f.ships === null) return
    haloText(
      ctx,
      String(f.ships),
      f.x - (8 * cos + 24 * sin) * s,
      f.y + (24 * cos - 8 * sin) * s,
      17 * s,
    )
  },

  drawReadout(ctx, r: ReadoutLook, unit) {
    const s = sizeOf(unit)
    const px = 22 * s
    const icon = px * 0.62
    const gap = 4 * s
    const padX = px * 0.65
    const height = px * 2.2
    const small = px * 0.62
    const dot = px * 0.5
    const refusal = r.refusal
    const shake =
      refusal && !refusal.reducedMotion
        ? Math.sin(refusal.progress * Math.PI * 7) * (1 - refusal.progress) * px * 0.5
        : 0
    const flash = refusal?.reducedMotion ? 1 - refusal.progress : 0

    const parts: { width: number; draw: (x: number) => void }[] = []
    if (r.fraction) {
      const { numerator, denominator } = r.fraction
      ctx.font = font(small)
      const width =
        Math.max(
          ctx.measureText(String(numerator)).width,
          ctx.measureText(String(denominator)).width,
        ) + gap
      parts.push({
        width,
        draw: (x) => {
          ctx.font = font(small)
          ctx.fillStyle = INK
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(String(numerator), x + width / 2, r.y - small * 0.55)
          ctx.fillText(String(denominator), x + width / 2, r.y + small * 0.6)
          ctx.fillRect(x, r.y - 1 * s, width, 2 * s)
        },
      })
    }
    if (r.percent !== null) {
      ctx.font = font(px)
      const text = `${r.percent}%`
      parts.push({
        width: ctx.measureText(text).width,
        draw: (x) => {
          ctx.font = font(px)
          ctx.fillStyle = INK
          ctx.textAlign = 'left'
          ctx.textBaseline = 'middle'
          ctx.fillText(text, x, r.y)
        },
      })
    }
    ctx.font = font(px)
    const shipsText = String(r.ships)
    const shipsWidth = ctx.measureText(shipsText).width
    parts.push({
      width: shipsWidth + gap + icon * 2,
      draw: (x) => {
        ctx.font = font(px)
        ctx.fillStyle = INK
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        ctx.fillText(shipsText, x, r.y)
        this.drawShipIcon(ctx, x + shipsWidth + gap + icon, r.y, icon, colours.you)
      },
    })

    const inner = parts.reduce((sum, part) => sum + part.width, 0) + dot * (parts.length - 1)
    const width = padX * 2 + inner
    const left = (r.side === 'right' ? r.x : r.x - width) + shake
    ctx.fillStyle = PANEL
    ctx.beginPath()
    ctx.roundRect(left, r.y - height / 2, width, height, height / 2)
    ctx.fill()
    if (flash > 0) {
      ctx.save()
      ctx.globalAlpha = flash * 0.85
      ctx.fillStyle = colours.foe
      ctx.fill()
      ctx.restore()
    }
    ctx.strokeStyle = flash > 0 ? colours.foe : EDGE
    ctx.lineWidth = 2 * s
    ctx.stroke()
    let x = left + padX
    parts.forEach((part, i) => {
      if (i > 0) {
        ctx.fillStyle = INK
        ctx.beginPath()
        ctx.arc(x + dot / 2, r.y, 1.8 * s, 0, TAU)
        ctx.fill()
        x += dot
      }
      part.draw(x)
      x += part.width
    })
  },

  drawShipIcon(ctx, x, y, size, colour) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(-0.6)
    rocket(ctx, size)
    ctx.fillStyle = colour
    ctx.fill()
    ctx.restore()
  },
}
