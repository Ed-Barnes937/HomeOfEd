import type { Owner } from '../../game/game.ts'
import { drawGlove } from '../../hints/drawGlove.ts'
import type {
  JourneyStopLook,
  PlanetColours,
  PlanetLook,
  ReadoutLook,
  Theme,
  ToughStopLook,
} from '../theme.ts'
import { hatch, scribble, seededRandom, seedOf, wobblyCircle, wobblyLine } from '../wobble.ts'
import { CHALK_FONT, loadChalkFont } from './chalkFont.ts'
import { drawSlate, SLATE } from './slate.ts'

const TAU = Math.PI * 2
const TOP = -Math.PI / 2
const CHALK = '#ffffff'
const PANEL = 'rgba(30, 50, 38, 0.94)'
const REFUSED = '#e0796c'
const FAINT = 'rgba(255, 255, 255, 0.45)'
const YELLOW_CHALK = '#f4dc7a'

const colours: Record<Owner, string> = { you: CHALK, foe: '#e8e2d0', neutral: '#b4bfb7' }

const planetColours: PlanetColours = {
  background: SLATE,
  fill: { you: '#86938d', foe: '#6d7c6b', neutral: SLATE },
  pick: '#46338b',
  sliceLine: { core: CHALK, halo: SLATE },
}

const SCRIBBLE = { spacing: 4.2, width: 1.9, angle: -0.5 }
const HATCH = { spacing: 6, width: 1.4, angle: 0.75 }
const PICK = { under: '#25145e', chalk: '#6043b9', spacing: 3, width: 1.8, angle: 0.6 }
const EDGE_IN = 1.2
const RING_GAP = 7

const sizeOf = (unit: number) => Math.min(1.5, Math.max(0.7, unit))
const font = (px: number) => `700 ${px}px "${CHALK_FONT}", ui-rounded, system-ui, sans-serif`
const planetSeed = (p: PlanetLook) => seedOf(p.x, p.y, p.radius)

let grainTile: HTMLCanvasElement | null | undefined
const grains = new WeakMap<CanvasRenderingContext2D, CanvasPattern | null>()

function grain(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (grainTile === undefined) grainTile = typeof document === 'undefined' ? null : grainSpecks()
  if (!grainTile) return null
  if (!grains.has(ctx)) grains.set(ctx, ctx.createPattern(grainTile, 'repeat'))
  return grains.get(ctx) ?? null
}

function grainSpecks(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 48
  canvas.height = 48
  const g = canvas.getContext('2d')!
  const random = seededRandom(23)
  g.fillStyle = SLATE
  for (let i = 0; i < 260; i++) {
    g.globalAlpha = 0.35 + random() * 0.5
    g.fillRect(random() * 48, random() * 48, 0.6 + random() * 1.2, 0.6 + random() * 1.2)
  }
  return canvas
}

function chalkStroke(ctx: CanvasRenderingContext2D, colour: string, width: number) {
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = colour
  ctx.lineWidth = width
  ctx.stroke()
  const specks = grain(ctx)
  if (!specks) return
  ctx.strokeStyle = specks
  ctx.stroke()
}

function chalkFill(ctx: CanvasRenderingContext2D, colour: string) {
  ctx.fillStyle = colour
  ctx.fill()
  const specks = grain(ctx)
  if (!specks) return
  ctx.fillStyle = specks
  ctx.fill()
}

function chalkText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, px: number) {
  ctx.font = font(px)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = SLATE
  ctx.lineWidth = px * 0.5
  ctx.strokeText(text, x, y)
  ctx.fillStyle = CHALK
  ctx.fillText(text, x, y)
}

function body(ctx: CanvasRenderingContext2D, p: PlanetLook, s: number) {
  const seed = planetSeed(p)
  ctx.save()
  ctx.beginPath()
  ctx.arc(p.x, p.y, p.radius, 0, TAU)
  ctx.fillStyle = SLATE
  ctx.fill()
  ctx.clip()
  if (p.owner === 'you') {
    scribble(ctx, p.x, p.y, p.radius, SCRIBBLE.angle, SCRIBBLE.spacing * s, seed)
    chalkStroke(ctx, colours.you, SCRIBBLE.width * s)
  } else if (p.owner === 'foe') {
    for (const [angle, offset] of [
      [HATCH.angle, 3],
      [-HATCH.angle, 4],
    ] as const) {
      hatch(ctx, p.x, p.y, p.radius, angle, HATCH.spacing * s, seed + offset)
      chalkStroke(ctx, colours.foe, HATCH.width * s)
    }
  }
  ctx.restore()
}

function edge(ctx: CanvasRenderingContext2D, p: PlanetLook, s: number) {
  ctx.beginPath()
  wobblyCircle(ctx, p.x, p.y, p.radius - 0.3 * s, planetSeed(p) + 1, EDGE_IN * s, true)
  chalkStroke(ctx, colours[p.owner], 2.4 * s)
}

function outline(ctx: CanvasRenderingContext2D, p: PlanetLook, s: number) {
  const style = chalkboard.outlines[p.owner]
  if (style === 'none') return
  ctx.save()
  if (style === 'dashed') ctx.setLineDash([8 * s, 6 * s])
  ctx.beginPath()
  wobblyCircle(ctx, p.x, p.y, p.radius + RING_GAP * s, planetSeed(p) + 2, 1.2 * s)
  chalkStroke(ctx, colours[p.owner], 3 * s)
  ctx.restore()
}

function circledInChalk(ctx: CanvasRenderingContext2D, p: PlanetLook, s: number) {
  if (!p.full) return
  ctx.save()
  ctx.globalAlpha = p.full.reducedMotion ? 0.9 : 0.3 + 0.7 * p.full.pulse
  ctx.beginPath()
  wobblyCircle(ctx, p.x, p.y, p.radius + (RING_GAP + 7) * s, planetSeed(p) + 3, 2.2 * s)
  chalkStroke(ctx, YELLOW_CHALK, 2.6 * s)
  ctx.restore()
}

function sliceLines(ctx: CanvasRenderingContext2D, p: PlanetLook, cut: number, s: number) {
  const seed = planetSeed(p) + 7
  const reach = p.radius - 1.5 * s
  ctx.beginPath()
  for (let i = 0; i < cut; i++) {
    const a = TOP + (i * TAU) / cut
    wobblyLine(
      ctx,
      p.x,
      p.y,
      p.x + Math.cos(a) * reach,
      p.y + Math.sin(a) * reach,
      seed + i,
      0.6 * s,
    )
  }
  ctx.lineCap = 'round'
  ctx.strokeStyle = planetColours.sliceLine.halo
  ctx.lineWidth = 4.5 * s
  ctx.stroke()
  chalkStroke(ctx, planetColours.sliceLine.core, 1.7 * s)
}

const ROCKET: readonly (readonly [number, number])[] = [
  [1, 0],
  [0.45, 0.3],
  [-0.45, 0.3],
  [-0.8, 0.62],
  [-0.68, 0],
  [-0.8, -0.62],
  [-0.45, -0.3],
  [0.45, -0.3],
]
const ROCKET_JITTER = ROCKET.map((_, i) => {
  const random = seededRandom(31 + i)
  return [(random() - 0.5) * 0.08, (random() - 0.5) * 0.08] as const
})

function rocket(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath()
  ROCKET.forEach(([x, y], i) => {
    const [jx, jy] = ROCKET_JITTER[i]!
    const px = (x + jx) * size
    const py = (y + jy) * size
    if (i) ctx.lineTo(px, py)
    else ctx.moveTo(px, py)
  })
  ctx.closePath()
}

const JOURNEY_STOP = 17

const clearing = (stop: JourneyStopLook) =>
  stop.sandbox
    ? 1.5 * stop.radius
    : stop.radius + (stop.state === 'next' ? 16 : 5) * (stop.radius / JOURNEY_STOP)

function journeyPath(ctx: CanvasRenderingContext2D, stops: readonly JourneyStopLook[]) {
  ctx.save()
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i]!
    const b = stops[i + 1]!
    const k = a.radius / JOURNEY_STOP
    const done = a.state === 'done'
    if (!done) ctx.setLineDash([4 * k, 6 * k])
    else ctx.setLineDash([])
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const ux = (b.x - a.x) / length
    const uy = (b.y - a.y) / length
    const from = clearing(a)
    const to = clearing(b)
    if (from + to >= length) continue
    ctx.beginPath()
    wobblyLine(ctx, a.x + ux * from, a.y + uy * from, b.x - ux * to, b.y - uy * to, 101 + i, 6 * k)
    chalkStroke(ctx, done ? colours.you : FAINT, (done ? 3 : 2) * k)
  }
  ctx.restore()
}

function spiral(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath()
  const random = seededRandom(41)
  for (let i = 0; i <= 60; i++) {
    const t = i / 60
    const a = t * TAU * 2.2
    const rr = r * (0.1 + 0.9 * t) + (random() - 0.5) * r * 0.06
    const px = x + Math.cos(a) * rr
    const py = y + Math.sin(a) * rr * 0.8
    if (i) ctx.lineTo(px, py)
    else ctx.moveTo(px, py)
  }
}

function padlock(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, k: number) {
  ctx.beginPath()
  ctx.arc(x, y - size * 0.15, size * 0.3, Math.PI, 0)
  ctx.moveTo(x - size * 0.3, y - size * 0.15)
  ctx.lineTo(x - size * 0.3, y + 0.05 * size)
  ctx.moveTo(x + size * 0.3, y - size * 0.15)
  ctx.lineTo(x + size * 0.3, y + 0.05 * size)
  chalkStroke(ctx, CHALK, 2.2 * k)
  ctx.beginPath()
  ctx.roundRect(x - size * 0.45, y, size * 0.9, size * 0.66, size * 0.12)
  chalkFill(ctx, CHALK)
}

function journeyStop(ctx: CanvasRenderingContext2D, stop: JourneyStopLook) {
  const k = stop.radius / JOURNEY_STOP
  const seed = seedOf(stop.x, stop.y)
  if (stop.sandbox) {
    spiral(ctx, stop.x, stop.y, stop.radius * 1.4)
    chalkStroke(ctx, stop.state === 'locked' ? FAINT : CHALK, 2.6 * k)
    if (stop.state === 'locked') {
      ctx.fillStyle = SLATE
      ctx.beginPath()
      ctx.arc(stop.x, stop.y, 13 * k, 0, TAU)
      ctx.fill()
    }
  } else {
    const owner: Owner = stop.state === 'done' ? 'you' : 'neutral'
    const disc = { x: stop.x, y: stop.y, radius: stop.radius, owner, ships: null }
    body(ctx, disc, k)
    edge(ctx, disc, k)
    if (stop.state === 'locked') {
      ctx.fillStyle = 'rgba(44, 70, 54, 0.55)'
      ctx.beginPath()
      ctx.arc(stop.x, stop.y, stop.radius, 0, TAU)
      ctx.fill()
    }
    if (stop.state === 'next') {
      for (const [gap, alpha] of [
        [7, 1],
        [14, 0.45],
      ] as const) {
        ctx.beginPath()
        wobblyCircle(ctx, stop.x, stop.y, stop.radius + gap * k, seed + gap, 1.2 * k)
        chalkStroke(ctx, `rgba(255, 255, 255, ${alpha})`, 3 * k)
      }
    }
  }
  if (stop.state === 'locked') padlock(ctx, stop.x, stop.y - 2 * k, 15 * k, k)
}

function chalkStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, seed: number) {
  const corner = (i: number) => {
    const a = TOP + (i / 10) * TAU
    const rr = i % 2 ? r * 0.45 : r
    return [x + Math.cos(a) * rr, y + Math.sin(a) * rr] as const
  }
  ctx.beginPath()
  for (let i = 0; i < 10; i++)
    wobblyLine(ctx, ...corner(i), ...corner(i + 1), seed + i, r * 0.08, i === 0)
  ctx.closePath()
}

function toughStop(ctx: CanvasRenderingContext2D, tough: ToughStopLook) {
  const k = tough.radius / JOURNEY_STOP
  const seed = seedOf(tough.x, tough.y)
  chalkStar(ctx, tough.x, tough.y, tough.radius * 1.4, seed)
  if (tough.state === 'done') chalkFill(ctx, YELLOW_CHALK)
  else {
    ctx.fillStyle = SLATE
    ctx.fill()
  }
  chalkStroke(ctx, tough.state === 'done' ? YELLOW_CHALK : CHALK, 2.6 * k)
}

export const chalkboard: Theme = {
  name: 'Chalkboard',
  journeyName: 'chalkboard',
  outlines: { you: 'solid', foe: 'dashed', neutral: 'none' },
  colours,
  planetColours,
  sounds: {
    launch: [
      { wave: 'triangle', from: 1700, to: 2300, start: 0, duration: 0.05, gain: 0.08 },
      { wave: 'triangle', from: 1900, to: 2600, start: 0.05, duration: 0.05, gain: 0.08 },
      { wave: 'sine', from: 520, to: 980, start: 0, duration: 0.14, gain: 0.12 },
    ],
    arrival: [
      { wave: 'triangle', from: 1300, to: 820, start: 0, duration: 0.045, gain: 0.14 },
      { wave: 'triangle', from: 1200, to: 760, start: 0.08, duration: 0.05, gain: 0.12 },
    ],
    capture: [
      { wave: 'triangle', from: 1047, to: 1000, start: 0, duration: 0.06, gain: 0.12 },
      { wave: 'triangle', from: 1319, to: 1260, start: 0.1, duration: 0.06, gain: 0.12 },
      { wave: 'triangle', from: 1568, to: 1500, start: 0.2, duration: 0.16, gain: 0.14 },
    ],
  },
  tokens: {
    '--fleet-background': SLATE,
    '--fleet-you': colours.you,
    '--fleet-foe': colours.foe,
    '--fleet-ink': CHALK,
    '--fleet-on-you': SLATE,
    '--fleet-on-foe': SLATE,
    '--fleet-panel': PANEL,
    '--fleet-panel-edge': 'rgba(255, 255, 255, 0.8)',
    '--fleet-font': `"${CHALK_FONT}", ui-rounded, system-ui, sans-serif`,
  },

  get ready() {
    return loadChalkFont()
  },

  drawBackground(ctx, width, height) {
    drawSlate(ctx, width, height)
  },

  drawJourney(ctx, stops) {
    journeyPath(ctx, stops)
    for (const stop of stops) journeyStop(ctx, stop)
    for (const { tough } of stops) if (tough) toughStop(ctx, tough)
  },

  drawHint(ctx, hand) {
    drawGlove(ctx, hand)
  },

  drawPlanet(ctx, p, unit) {
    const s = sizeOf(unit)
    body(ctx, p, s)
    edge(ctx, p, s)
    outline(ctx, p, s)
    circledInChalk(ctx, p, s)
    if (p.ships !== null) chalkText(ctx, String(p.ships), p.x, p.y, Math.max(15, p.radius * 0.58))
  },

  drawSelectedPlanet(ctx, p, unit) {
    const s = sizeOf(unit)
    const span = TAU / p.cut
    body(ctx, p, s)
    if (p.pick.length) {
      ctx.save()
      ctx.beginPath()
      for (const i of p.pick) {
        ctx.moveTo(p.x, p.y)
        ctx.arc(p.x, p.y, p.radius, TOP + i * span, TOP + (i + 1) * span)
        ctx.closePath()
      }
      chalkFill(ctx, PICK.under)
      ctx.clip()
      scribble(ctx, p.x, p.y, p.radius, PICK.angle, PICK.spacing * s, planetSeed(p) + 11)
      chalkStroke(ctx, PICK.chalk, PICK.width * s)
      ctx.restore()
    }
    sliceLines(ctx, p, p.cut, s)
    edge(ctx, p, s)
    outline(ctx, p, s)
    circledInChalk(ctx, p, s)
    chalkText(ctx, String(p.ships), p.x, p.y + p.radius + 22 * s, 18 * s)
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
      rocket(ctx, 10 * s)
      if (f.owner === 'you') chalkFill(ctx, colours.you)
      else {
        ctx.setLineDash([3 * s, 2.5 * s])
        chalkStroke(ctx, colours[f.owner], 1.8 * s)
      }
      ctx.restore()
    }
    if (f.ships === null) return
    chalkText(
      ctx,
      String(f.ships),
      f.x - (8 * cos + 24 * sin) * s,
      f.y + (24 * cos - 8 * sin) * s,
      18 * s,
    )
  },

  drawReadout(ctx, r: ReadoutLook, unit) {
    const s = sizeOf(unit)
    const px = 23 * s
    const icon = px * 0.62
    const gap = 4 * s
    const padX = px * 0.65
    const height = px * 2.2
    const small = px * 0.64
    const dot = px * 0.5
    const refusal = r.refusal
    const shake =
      refusal && !refusal.reducedMotion
        ? Math.sin(refusal.progress * Math.PI * 7) * (1 - refusal.progress) * px * 0.5
        : 0
    const flash = refusal?.reducedMotion ? 1 - refusal.progress : 0
    const ink = () => {
      ctx.fillStyle = CHALK
      ctx.textBaseline = 'middle'
    }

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
          ink()
          ctx.textAlign = 'center'
          ctx.fillText(String(numerator), x + width / 2, r.y - small * 0.55)
          ctx.fillText(String(denominator), x + width / 2, r.y + small * 0.62)
          ctx.beginPath()
          wobblyLine(ctx, x, r.y, x + width, r.y, 71, 0.8 * s)
          chalkStroke(ctx, CHALK, 2.2 * s)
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
          ink()
          ctx.textAlign = 'left'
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
        ink()
        ctx.textAlign = 'left'
        ctx.fillText(shipsText, x, r.y)
        this.drawShipIcon(ctx, x + shipsWidth + gap + icon, r.y, icon, colours.you)
      },
    })

    const inner = parts.reduce((sum, part) => sum + part.width, 0) + dot * (parts.length - 1)
    const width = padX * 2 + inner
    const left = (r.side === 'right' ? r.x : r.x - width) + shake
    const top = r.y - height / 2
    ctx.fillStyle = PANEL
    ctx.beginPath()
    ctx.roundRect(left, top, width, height, height * 0.3)
    ctx.fill()
    if (flash > 0) {
      ctx.save()
      ctx.globalAlpha = flash * 0.75
      ctx.fillStyle = REFUSED
      ctx.fill()
      ctx.restore()
    }
    ctx.beginPath()
    wobblyLine(ctx, left + 6 * s, top, left + width - 4 * s, top + 1 * s, 81, 1.2 * s)
    wobblyLine(ctx, left + width, top + 3 * s, left + width, top + height - 4 * s, 82, 1.2 * s)
    wobblyLine(ctx, left + width - 3 * s, top + height, left + 3 * s, top + height, 83, 1.2 * s)
    wobblyLine(ctx, left, top + height - 3 * s, left + 1 * s, top + 2 * s, 84, 1.2 * s)
    chalkStroke(ctx, flash > 0 ? REFUSED : 'rgba(255, 255, 255, 0.85)', 2.2 * s)
    let x = left + padX
    parts.forEach((part, i) => {
      if (i > 0) {
        ctx.fillStyle = CHALK
        ctx.beginPath()
        ctx.arc(x + dot / 2, r.y, 1.9 * s, 0, TAU)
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
    chalkFill(ctx, colour)
    ctx.restore()
  },
}
