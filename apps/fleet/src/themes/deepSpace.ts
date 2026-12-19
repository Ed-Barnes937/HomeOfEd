import type { Owner } from '../game/game.ts'
import { drawGlove } from '../hints/drawGlove.ts'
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
const NAVY = '#0e1228'
const TEXT_HALO = 'rgba(8, 12, 32, 0.85)'
const PANEL = 'rgba(14, 18, 40, 0.92)'
const INK = '#ffffff'
const EDGE = '#a9e2ff'

const colours: Record<Owner, string> = { you: '#3a96ec', foe: '#ff7a45', neutral: '#4c5266' }

const planetColours: PlanetColours = {
  background: NAVY,
  fill: { you: '#1e3c96', foe: '#8a2a16', neutral: '#4c5266' },
  pick: '#ffffff',
  sliceLine: { core: NAVY, halo: '#c9d8ff' },
}

const STARS_PER_PX = 1 / 26000
const stars = starField(120, 5)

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
    radius: 0.5 + next() ** 6 * 0.8,
    alpha: 0.12 + next() * 0.3,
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

function dart(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath()
  ctx.moveTo(s, 0)
  ctx.lineTo(-0.7 * s, 0.62 * s)
  ctx.lineTo(-0.35 * s, 0)
  ctx.lineTo(-0.7 * s, -0.62 * s)
  ctx.closePath()
}

function body(
  ctx: CanvasRenderingContext2D,
  p: PlanetLook,
  r: number,
  fill: Readonly<Record<Owner, string>> = planetColours.fill,
) {
  ctx.fillStyle = fill[p.owner]
  ctx.beginPath()
  ctx.arc(p.x, p.y, r, 0, TAU)
  ctx.fill()
}

function outline(ctx: CanvasRenderingContext2D, p: PlanetLook, r: number, s: number) {
  const style = deepSpace.outlines[p.owner]
  if (style === 'none') return
  ctx.save()
  ctx.lineWidth = 3 * s
  ctx.strokeStyle = colours[p.owner]
  if (style === 'dashed') ctx.setLineDash([9 * s, 7 * s])
  ctx.beginPath()
  ctx.arc(p.x, p.y, r + 6 * s, 0, TAU)
  ctx.stroke()
  ctx.restore()
}

function fullGlow(ctx: CanvasRenderingContext2D, p: PlanetLook, s: number) {
  if (!p.full) return
  ctx.save()
  ctx.globalAlpha = p.full.reducedMotion ? 0.85 : 0.3 + 0.7 * p.full.pulse
  ctx.strokeStyle = EDGE
  ctx.shadowColor = EDGE
  ctx.shadowBlur = 12 * s
  ctx.lineWidth = 2.5 * s
  ctx.beginPath()
  ctx.arc(p.x, p.y, p.radius + 12 * s, 0, TAU)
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
const LOCKED_FILL = 'rgba(70, 76, 96, 0.9)'
const LOCK_INK = 'rgba(220, 226, 240, 0.85)'
const GALAXY = 'rgba(200, 190, 255, 0.35)'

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
    ctx.strokeStyle = done ? EDGE : 'rgba(255, 255, 255, 0.28)'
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

function galaxy(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath()
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i <= 50; i++) {
      const t = i / 50
      const a = arm * Math.PI + t * TAU * 1.1
      const rr = r * (0.12 + 0.88 * t)
      const px = x + Math.cos(a) * rr
      const py = y + Math.sin(a) * rr * 0.75
      if (i) ctx.lineTo(px, py)
      else ctx.moveTo(px, py)
    }
  }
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

function journeyStop(ctx: CanvasRenderingContext2D, stop: JourneyStopLook) {
  const k = stop.radius / JOURNEY_STOP
  const disc = (owner: Owner) =>
    body(ctx, { x: stop.x, y: stop.y, radius: stop.radius, owner, ships: 0 }, stop.radius, colours)
  const clearing = stop.sandbox
    ? 1.5 * stop.radius
    : stop.radius + (stop.state === 'next' ? 14 * k : 0)
  ctx.fillStyle = NAVY
  ctx.beginPath()
  ctx.arc(stop.x, stop.y, clearing, 0, TAU)
  ctx.fill()
  if (stop.sandbox) {
    ctx.save()
    ctx.strokeStyle = GALAXY
    ctx.lineWidth = 3 * k
    galaxy(ctx, stop.x, stop.y, stop.radius * 1.5)
    ctx.stroke()
    ctx.restore()
    if (stop.state === 'locked') {
      ctx.fillStyle = NAVY
      ctx.beginPath()
      ctx.arc(stop.x, stop.y, 13 * k, 0, TAU)
      ctx.fill()
    }
  } else if (stop.state === 'done') {
    ctx.save()
    ctx.shadowColor = colours.you
    ctx.shadowBlur = 16 * k
    disc('you')
    ctx.restore()
  } else if (stop.state === 'next') {
    disc('neutral')
    ctx.lineWidth = 3 * k
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'
    ctx.beginPath()
    ctx.arc(stop.x, stop.y, stop.radius + 7 * k, 0, TAU)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
    ctx.beginPath()
    ctx.arc(stop.x, stop.y, stop.radius + 14 * k, 0, TAU)
    ctx.stroke()
  } else {
    ctx.fillStyle = LOCKED_FILL
    ctx.beginPath()
    ctx.arc(stop.x, stop.y, stop.radius, 0, TAU)
    ctx.fill()
  }
  if (stop.state === 'locked') padlock(ctx, stop.x, stop.y - 2 * k, 15 * k, k)
}

function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU - Math.PI / 2
    const rr = i % 2 ? r * 0.32 : r
    if (i) ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
    else ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
  }
  ctx.closePath()
}

function toughStop(ctx: CanvasRenderingContext2D, tough: ToughStopLook) {
  const k = tough.radius / JOURNEY_STOP
  ctx.fillStyle = NAVY
  ctx.beginPath()
  ctx.arc(tough.x, tough.y, tough.radius * 1.3, 0, TAU)
  ctx.fill()
  ctx.save()
  sparkle(ctx, tough.x, tough.y, tough.radius * 1.3)
  if (tough.state === 'done') {
    ctx.shadowColor = colours.you
    ctx.shadowBlur = 14 * k
    ctx.fillStyle = colours.you
    ctx.fill()
  } else {
    ctx.lineJoin = 'round'
    ctx.lineWidth = 3 * k
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.stroke()
  }
  ctx.restore()
}

export const deepSpace: Theme = {
  name: 'Deep space',
  journeyName: 'galaxy',
  outlines: { you: 'solid', foe: 'dashed', neutral: 'none' },
  colours,
  planetColours,
  sounds: {
    launch: [{ wave: 'sine', from: 320, to: 720, start: 0, duration: 0.22, gain: 0.3 }],
    arrival: [{ wave: 'sine', from: 660, to: 520, start: 0, duration: 0.18, gain: 0.25 }],
    capture: [
      { wave: 'triangle', from: 523, to: 523, start: 0, duration: 0.14, gain: 0.15 },
      { wave: 'triangle', from: 659, to: 659, start: 0.08, duration: 0.14, gain: 0.15 },
      { wave: 'triangle', from: 784, to: 784, start: 0.16, duration: 0.24, gain: 0.15 },
    ],
  },
  tokens: {
    '--fleet-background': NAVY,
    '--fleet-you': colours.you,
    '--fleet-foe': colours.foe,
    '--fleet-ink': INK,
    '--fleet-panel': PANEL,
    '--fleet-panel-edge': EDGE,
    '--fleet-font': 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif',
  },

  drawBackground(ctx, width, height) {
    ctx.fillStyle = NAVY
    ctx.fillRect(0, 0, width, height)
    const shown = Math.min(stars.length, Math.round(width * height * STARS_PER_PX))
    for (const star of stars.slice(0, shown)) {
      ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`
      ctx.beginPath()
      ctx.arc(star.x * width, star.y * height, star.radius, 0, TAU)
      ctx.fill()
    }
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
    body(ctx, p, p.radius)
    outline(ctx, p, p.radius, s)
    fullGlow(ctx, p, s)
    if (p.ships !== null) haloText(ctx, String(p.ships), p.x, p.y, Math.max(14, p.radius * 0.55))
  },

  drawSelectedPlanet(ctx, p, unit) {
    const s = sizeOf(unit)
    const span = TAU / p.cut
    body(ctx, p, p.radius)
    ctx.fillStyle = planetColours.pick
    for (const i of p.pick) {
      sector(ctx, p.x, p.y, p.radius, TOP + i * span, TOP + (i + 1) * span)
      ctx.fill()
    }
    const lines = Array.from({ length: p.cut }, (_, i) => TOP + i * span)
    sliceLines(ctx, p, lines, s)
    outline(ctx, p, p.radius, s)
    fullGlow(ctx, p, s)
    haloText(ctx, String(p.ships), p.x, p.y + p.radius + 22 * s, 17 * s)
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
      dart(ctx, 9 * s)
      ctx.fillStyle = colours[f.owner]
      ctx.fill()
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'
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
    ctx.rotate(-0.45)
    dart(ctx, size)
    ctx.fillStyle = colour
    ctx.fill()
    ctx.restore()
  },
}
