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
import { loadPencilFont, PENCIL_FONT_STACK, pencilFont } from './font.ts'
import { drawPaper, loadPaper, PAPER } from './paper.ts'
import { hatch, seedOf, wobbleCircle, wobbleLine } from './wobble.ts'

const TAU = Math.PI * 2
const TOP = -Math.PI / 2
const GRAPHITE = '#3b3d45'
const INK = '#26272e'
const CARD = '#fbf8f0'

const colours: Record<Owner, string> = { you: '#142260', foe: '#c8402c', neutral: '#6b6d76' }

const planetColours: PlanetColours = {
  background: PAPER,
  fill: { you: '#5a7dc8', foe: '#f2c7bb', neutral: '#e7e3d9' },
  pick: '#fde997',
  sliceLine: { core: INK, halo: PAPER },
}

interface Layer {
  colour: string
  angle: number
  spacing: number
  width: number
  alpha: number
}

const FILLS: Record<Owner, { wash: string; layers: Layer[] }> = {
  you: {
    wash: '#6a90e0',
    layers: [
      { colour: '#2c5ac4', angle: 0.8, spacing: 3, width: 1.5, alpha: 0.85 },
      { colour: '#1d46a8', angle: -0.7, spacing: 4.6, width: 1.2, alpha: 0.6 },
    ],
  },
  foe: {
    wash: '#f8e0d8',
    layers: [{ colour: colours.foe, angle: -0.8, spacing: 3.4, width: 1.2, alpha: 0.45 }],
  },
  neutral: {
    wash: PAPER,
    layers: [{ colour: GRAPHITE, angle: 0.8, spacing: 7, width: 0.9, alpha: 0.35 }],
  },
}

const PICK_WASH = '#fff0a8'
const PICK_HATCH: Layer = { colour: '#f0c440', angle: 0.35, spacing: 3.4, width: 1.4, alpha: 0.55 }

const sizeOf = (unit: number) => Math.min(1.5, Math.max(0.7, unit))
const shapeSeed = (p: { x: number; y: number; radius: number }) => seedOf(p.x, p.y, p.radius)

function pencilLine(ctx: CanvasRenderingContext2D, colour: string, width: number) {
  ctx.strokeStyle = colour
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
}

function shade(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  layer: Layer,
  seed: number,
  s: number,
) {
  ctx.globalAlpha = layer.alpha
  pencilLine(ctx, layer.colour, layer.width * s)
  hatch(ctx, x, y, r, layer.angle, layer.spacing * s, seed, 0.6 * s)
  ctx.stroke()
  ctx.globalAlpha = 1
}

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
}

function sector(ctx: CanvasRenderingContext2D, p: PlanetLook, a0: number, a1: number) {
  ctx.beginPath()
  ctx.moveTo(p.x, p.y)
  ctx.arc(p.x, p.y, p.radius, a0, a1)
  ctx.closePath()
}

function body(
  ctx: CanvasRenderingContext2D,
  p: { x: number; y: number; radius: number },
  owner: Owner,
  s: number,
) {
  const seed = shapeSeed(p)
  const fill = FILLS[owner]
  ctx.save()
  ctx.fillStyle = fill.wash
  disc(ctx, p.x, p.y, p.radius)
  ctx.fill()
  ctx.clip()
  fill.layers.forEach((layer, i) => shade(ctx, p.x, p.y, p.radius, layer, seed + i, s))
  ctx.restore()
  pencilLine(ctx, GRAPHITE, 1.6 * s)
  wobbleCircle(ctx, p.x, p.y, p.radius - 1.4 * s, seed + 7, 0.9 * s)
  ctx.stroke()
}

function outline(ctx: CanvasRenderingContext2D, p: PlanetLook, s: number) {
  const style = pencil.outlines[p.owner]
  if (style === 'none') return
  const seed = shapeSeed(p) + 11
  const r = p.radius + 6 * s
  ctx.save()
  pencilLine(ctx, colours[p.owner], 2.6 * s)
  if (style === 'dashed') ctx.setLineDash([9 * s, 7 * s])
  wobbleCircle(ctx, p.x, p.y, r, seed, 1.1 * s)
  ctx.stroke()
  if (style === 'solid') {
    pencilLine(ctx, colours[p.owner], 1.1 * s)
    wobbleCircle(ctx, p.x, p.y, r + 0.8 * s, seed + 1, 1.3 * s)
    ctx.stroke()
  }
  ctx.restore()
}

function shineStrokes(ctx: CanvasRenderingContext2D, p: PlanetLook, s: number) {
  if (!p.full) return
  const seed = shapeSeed(p) + 41
  ctx.save()
  ctx.globalAlpha = p.full.reducedMotion ? 0.9 : 0.3 + 0.7 * p.full.pulse
  pencilLine(ctx, colours.you, 2 * s)
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = TOP + (i + 0.5) * (TAU / 8)
    const [from, to] = [p.radius + 12 * s, p.radius + 20 * s]
    const [cos, sin] = [Math.cos(a), Math.sin(a)]
    wobbleLine(ctx, p.x + cos * from, p.y + sin * from, p.x + cos * to, p.y + sin * to, seed + i, s)
  }
  ctx.stroke()
  ctx.restore()
}

function pencilText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  px: number,
  halo: boolean,
) {
  ctx.font = pencilFont(px)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  if (halo) {
    ctx.strokeStyle = PAPER
    ctx.lineWidth = Math.max(4, px * 0.24)
    ctx.strokeText(text, x, y)
  }
  ctx.fillStyle = INK
  ctx.fillText(text, x, y)
}

function sliceLines(ctx: CanvasRenderingContext2D, p: PlanetLook, angles: number[], s: number) {
  const seed = shapeSeed(p) + 23
  const reach = p.radius - 1.5 * s
  const path = () => {
    ctx.beginPath()
    angles.forEach((angle, i) =>
      wobbleLine(
        ctx,
        p.x,
        p.y,
        p.x + Math.cos(angle) * reach,
        p.y + Math.sin(angle) * reach,
        seed + i,
        0.6 * s,
      ),
    )
  }
  pencilLine(ctx, planetColours.sliceLine.halo, 4.5 * s)
  path()
  ctx.stroke()
  pencilLine(ctx, planetColours.sliceLine.core, 1.9 * s)
  path()
  ctx.stroke()
}

function rocket(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath()
  ctx.moveTo(s, 0)
  ctx.quadraticCurveTo(0.45 * s, -0.4 * s, -0.4 * s, -0.3 * s)
  ctx.lineTo(-0.85 * s, -0.66 * s)
  ctx.lineTo(-0.62 * s, 0)
  ctx.lineTo(-0.85 * s, 0.66 * s)
  ctx.lineTo(-0.4 * s, 0.3 * s)
  ctx.quadraticCurveTo(0.45 * s, 0.4 * s, s, 0)
  ctx.closePath()
}

function drawnRocket(ctx: CanvasRenderingContext2D, size: number, colour: string) {
  rocket(ctx, size)
  ctx.fillStyle = colour
  ctx.fill()
  pencilLine(ctx, INK, Math.max(1, size * 0.13))
  ctx.stroke()
}

const JOURNEY_STOP = 17

function padlock(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, k: number) {
  ctx.save()
  pencilLine(ctx, GRAPHITE, 2 * k)
  ctx.beginPath()
  ctx.arc(x, y - size * 0.15, size * 0.32, Math.PI, 0)
  ctx.moveTo(x - size * 0.32, y - size * 0.15)
  ctx.lineTo(x - size * 0.32, y + 0.05 * size)
  ctx.moveTo(x + size * 0.32, y - size * 0.15)
  ctx.lineTo(x + size * 0.32, y + 0.05 * size)
  ctx.stroke()
  ctx.fillStyle = GRAPHITE
  ctx.beginPath()
  ctx.roundRect(x - size * 0.48, y, size * 0.96, size * 0.7, size * 0.12)
  ctx.fill()
  ctx.restore()
}

function spiral(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, seed: number) {
  ctx.beginPath()
  const turns = 2.6
  const steps = 90
  const phase = (seed % 628) / 100
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const a = phase + t * TAU * turns
    const rr = r * (0.1 + 0.9 * t) * (1 + 0.04 * Math.sin(a * 3 + phase))
    const px = x + Math.cos(a) * rr
    const py = y + Math.sin(a) * rr * 0.8
    if (i) ctx.lineTo(px, py)
    else ctx.moveTo(px, py)
  }
}

function journeyPath(ctx: CanvasRenderingContext2D, stops: readonly JourneyStopLook[]) {
  ctx.save()
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i]!
    const b = stops[i + 1]!
    const k = a.radius / JOURNEY_STOP
    const done = a.state === 'done'
    pencilLine(ctx, GRAPHITE, (done ? 2.2 : 1.5) * k)
    ctx.globalAlpha = done ? 1 : 0.6
    ctx.beginPath()
    const pieces = 9
    for (let j = 0; j < pieces; j++) {
      if (!done && j % 2) continue
      const t0 = j / pieces
      const t1 = (j + 1) / pieces
      wobbleLine(
        ctx,
        a.x + (b.x - a.x) * t0,
        a.y + (b.y - a.y) * t0,
        a.x + (b.x - a.x) * t1,
        a.y + (b.y - a.y) * t1,
        i * 31 + j,
        0.8 * k,
      )
    }
    ctx.stroke()
  }
  ctx.restore()
}

function journeyStop(ctx: CanvasRenderingContext2D, stop: JourneyStopLook) {
  const k = stop.radius / JOURNEY_STOP
  const seed = shapeSeed(stop)
  const clearing = stop.sandbox
    ? 1.5 * stop.radius
    : stop.radius + (stop.state === 'next' ? 13 * k : 3 * k)
  ctx.fillStyle = PAPER
  disc(ctx, stop.x, stop.y, clearing)
  ctx.fill()
  if (stop.sandbox) {
    ctx.save()
    pencilLine(ctx, GRAPHITE, 1.8 * k)
    ctx.globalAlpha = stop.state === 'locked' ? 0.45 : 0.85
    spiral(ctx, stop.x, stop.y, stop.radius * 1.4, seed)
    ctx.stroke()
    ctx.restore()
    if (stop.state === 'locked') {
      ctx.fillStyle = PAPER
      disc(ctx, stop.x, stop.y, 13 * k)
      ctx.fill()
    }
  } else if (stop.state === 'done') {
    ctx.save()
    ctx.fillStyle = colours.you
    disc(ctx, stop.x, stop.y, stop.radius)
    ctx.fill()
    ctx.clip()
    shade(
      ctx,
      stop.x,
      stop.y,
      stop.radius,
      { colour: '#3a5ab8', angle: 0.8, spacing: 3, width: 1.2, alpha: 0.6 },
      seed,
      k,
    )
    ctx.restore()
    pencilLine(ctx, GRAPHITE, 1.6 * k)
    wobbleCircle(ctx, stop.x, stop.y, stop.radius - 1.2 * k, seed + 7, 0.9 * k)
    ctx.stroke()
  } else if (stop.state === 'next') {
    body(ctx, stop, 'neutral', k)
    pencilLine(ctx, GRAPHITE, 2.4 * k)
    wobbleCircle(ctx, stop.x, stop.y, stop.radius + 6 * k, seed + 3, 1.4 * k)
    ctx.stroke()
    pencilLine(ctx, GRAPHITE, 1.4 * k)
    wobbleCircle(ctx, stop.x, stop.y, stop.radius + 10 * k, seed + 4, 1.7 * k)
    ctx.stroke()
  } else {
    ctx.save()
    ctx.globalAlpha = 0.55
    pencilLine(ctx, GRAPHITE, 1.4 * k)
    wobbleCircle(ctx, stop.x, stop.y, stop.radius - 1.2 * k, seed + 7, 0.9 * k)
    ctx.stroke()
    ctx.restore()
  }
  if (stop.state === 'locked') padlock(ctx, stop.x, stop.y - 2 * k, 15 * k, k)
}

function readoutBox(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  width: number,
  height: number,
  s: number,
) {
  const r = height / 2
  ctx.beginPath()
  ctx.roundRect(left, top, width, height, r)
  const wobble = 0.8 * s
  const edge = () => {
    ctx.beginPath()
    wobbleLine(ctx, left + r, top, left + width - r, top, 11, wobble)
    ctx.arc(left + width - r, top + r, r, -Math.PI / 2, Math.PI / 2)
    wobbleLine(ctx, left + width - r, top + height, left + r, top + height, 13, wobble, true)
    ctx.arc(left + r, top + r, r, Math.PI / 2, (3 * Math.PI) / 2)
    ctx.closePath()
  }
  return edge
}

function pencilStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, seed: number) {
  const corner = (i: number) => {
    const a = TOP + (i / 10) * TAU
    const rr = i % 2 ? r * 0.45 : r
    return [x + Math.cos(a) * rr, y + Math.sin(a) * rr] as const
  }
  ctx.beginPath()
  ctx.moveTo(...corner(0))
  for (let i = 0; i < 10; i++)
    wobbleLine(ctx, ...corner(i), ...corner(i + 1), seed + i, r * 0.06, true)
  ctx.closePath()
}

function toughStop(ctx: CanvasRenderingContext2D, tough: ToughStopLook) {
  const k = tough.radius / JOURNEY_STOP
  const seed = shapeSeed(tough)
  ctx.fillStyle = PAPER
  disc(ctx, tough.x, tough.y, tough.radius * 1.4)
  ctx.fill()
  pencilStar(ctx, tough.x, tough.y, tough.radius * 1.35, seed)
  if (tough.state === 'done') {
    ctx.fillStyle = colours.you
    ctx.fill()
  }
  pencilLine(ctx, GRAPHITE, 2 * k)
  ctx.stroke()
}

export const pencil: Theme = {
  name: 'Pencil',
  journeyName: 'sketchbook',
  outlines: { you: 'solid', foe: 'dashed', neutral: 'none' },
  colours,
  planetColours,
  sounds: {
    launch: [
      { wave: 'noise', from: 2600, to: 4200, start: 0, duration: 0.07, gain: 0.18 },
      { wave: 'noise', from: 3000, to: 5000, start: 0.07, duration: 0.1, gain: 0.16 },
    ],
    arrival: [
      { wave: 'noise', from: 1800, to: 1200, start: 0, duration: 0.05, gain: 0.2 },
      { wave: 'sine', from: 380, to: 240, start: 0, duration: 0.08, gain: 0.14 },
    ],
    capture: [
      { wave: 'noise', from: 2200, to: 3600, start: 0, duration: 0.06, gain: 0.1 },
      { wave: 'noise', from: 3400, to: 2200, start: 0.07, duration: 0.06, gain: 0.1 },
      { wave: 'noise', from: 2400, to: 3800, start: 0.14, duration: 0.08, gain: 0.1 },
      { wave: 'triangle', from: 660, to: 880, start: 0.24, duration: 0.2, gain: 0.12 },
    ],
  },
  tokens: {
    '--fleet-background': PAPER,
    '--fleet-you': colours.you,
    '--fleet-on-you': PAPER,
    '--fleet-foe': colours.foe,
    '--fleet-ink': INK,
    '--fleet-panel': 'rgba(251, 248, 240, 0.94)',
    '--fleet-panel-edge': GRAPHITE,
    '--fleet-font': PENCIL_FONT_STACK,
  },

  get ready() {
    return loadPaper()
  },

  drawBackground(ctx, width, height) {
    loadPencilFont()
    drawPaper(ctx, width, height)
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
    body(ctx, p, p.owner, s)
    outline(ctx, p, s)
    shineStrokes(ctx, p, s)
    if (p.ships !== null)
      pencilText(ctx, String(p.ships), p.x, p.y, Math.max(16, p.radius * 0.66), true)
  },

  drawSelectedPlanet(ctx, p, unit) {
    const s = sizeOf(unit)
    const span = TAU / p.cut
    const seed = shapeSeed(p) + 31
    body(ctx, p, p.owner, s)
    for (const i of p.pick) {
      ctx.save()
      sector(ctx, p, TOP + i * span, TOP + (i + 1) * span)
      ctx.fillStyle = PICK_WASH
      ctx.fill()
      ctx.clip()
      shade(ctx, p.x, p.y, p.radius, PICK_HATCH, seed + i, s)
      ctx.restore()
    }
    const lines = Array.from({ length: p.cut }, (_, i) => TOP + i * span)
    sliceLines(ctx, p, lines, s)
    outline(ctx, p, s)
    shineStrokes(ctx, p, s)
    pencilText(ctx, String(p.ships), p.x, p.y + p.radius + 22 * s, 22 * s, true)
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
      drawnRocket(ctx, 10 * s, colours[f.owner])
      ctx.restore()
    }
    if (f.ships === null) return
    pencilText(
      ctx,
      String(f.ships),
      f.x - (8 * cos + 25 * sin) * s,
      f.y + (25 * cos - 8 * sin) * s,
      21 * s,
      true,
    )
  },

  drawReadout(ctx, r: ReadoutLook, unit) {
    const s = sizeOf(unit)
    const px = 26 * s
    const icon = px * 0.5
    const gap = 9 * s
    const padX = px * 0.55
    const height = px * 1.9
    const small = px * 0.68
    const dot = px * 0.75
    const refusal = r.refusal
    const shake =
      refusal && !refusal.reducedMotion
        ? Math.sin(refusal.progress * Math.PI * 7) * (1 - refusal.progress) * px * 0.5
        : 0
    const flash = refusal?.reducedMotion ? 1 - refusal.progress : 0

    const parts: { width: number; draw: (x: number) => void }[] = []
    if (r.fraction) {
      const { numerator, denominator } = r.fraction
      ctx.font = pencilFont(small)
      const width =
        Math.max(
          ctx.measureText(String(numerator)).width,
          ctx.measureText(String(denominator)).width,
        ) + gap
      parts.push({
        width,
        draw: (x) => {
          pencilText(ctx, String(numerator), x + width / 2, r.y - small * 0.6, small, false)
          pencilText(ctx, String(denominator), x + width / 2, r.y + small * 0.66, small, false)
          pencilLine(ctx, INK, 1.8 * s)
          ctx.beginPath()
          wobbleLine(ctx, x, r.y, x + width, r.y, 77, 0.5 * s)
          ctx.stroke()
        },
      })
    }
    if (r.percent !== null) {
      ctx.font = pencilFont(px)
      const text = `${r.percent}%`
      const width = ctx.measureText(text).width
      parts.push({
        width,
        draw: (x) => pencilText(ctx, text, x + width / 2, r.y, px, false),
      })
    }
    ctx.font = pencilFont(px)
    const shipsText = String(r.ships)
    const shipsWidth = ctx.measureText(shipsText).width
    parts.push({
      width: shipsWidth + gap + icon * 2,
      draw: (x) => {
        pencilText(ctx, shipsText, x + shipsWidth / 2, r.y, px, false)
        this.drawShipIcon(ctx, x + shipsWidth + gap + icon, r.y, icon, colours.you)
      },
    })

    const inner = parts.reduce((sum, part) => sum + part.width, 0) + dot * (parts.length - 1)
    const width = padX * 2 + inner
    const left = (r.side === 'right' ? r.x : r.x - width) + shake
    const top = r.y - height / 2
    const edge = readoutBox(ctx, left, top, width, height, s)
    ctx.fillStyle = CARD
    ctx.fill()
    if (flash > 0) {
      ctx.save()
      ctx.globalAlpha = flash * 0.85
      ctx.fillStyle = colours.foe
      ctx.fill()
      ctx.restore()
    }
    pencilLine(ctx, flash > 0 ? colours.foe : GRAPHITE, 1.8 * s)
    edge()
    ctx.stroke()
    let x = left + padX
    parts.forEach((part, i) => {
      if (i > 0) {
        ctx.fillStyle = INK
        disc(ctx, x + dot / 2, r.y, 1.8 * s)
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
    drawnRocket(ctx, size, colour)
    ctx.restore()
  },
}
