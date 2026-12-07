import type { Owner } from '../game/game.ts'
import type { PlanetLook, ReadoutLook, Theme } from './theme.ts'

const TAU = Math.PI * 2
const TOP = -Math.PI / 2
const NAVY = '#0e1228'
const TEXT_HALO = 'rgba(8, 12, 32, 0.85)'
const SLICE_HALO = 'rgba(255, 255, 255, 0.55)'
const PANEL = 'rgba(14, 18, 40, 0.92)'
const INK = '#ffffff'

const colours: Record<Owner, string> = { you: '#5ec2ff', foe: '#ff7a45', neutral: '#4c5266' }
const rings: Record<Owner, string> = { you: '#a9e2ff', foe: '#ffa47a', neutral: '#4c5266' }
const highlights: Record<Owner, string> = { you: '#a6ddff', foe: '#ffb699', neutral: '#9da0ab' }

const STARS_PER_PX = 1 / 9000
const stars = starField(400, 5)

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
    radius: 0.5 + next() ** 6 * 1.6,
    alpha: 0.15 + next() * 0.75,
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

function body(ctx: CanvasRenderingContext2D, p: PlanetLook, r: number, s: number) {
  ctx.fillStyle = colours[p.owner]
  ctx.beginPath()
  ctx.arc(p.x, p.y, r, 0, TAU)
  ctx.fill()
  ctx.strokeStyle = highlights[p.owner]
  ctx.lineWidth = 2 * s
  ctx.beginPath()
  ctx.arc(p.x, p.y, r - 3 * s, -2.7, -0.9)
  ctx.stroke()
}

function outline(ctx: CanvasRenderingContext2D, p: PlanetLook, r: number, s: number) {
  const style = deepSpace.outlines[p.owner]
  if (style === 'none') return
  ctx.save()
  ctx.lineWidth = 3 * s
  ctx.strokeStyle = rings[p.owner]
  if (style === 'dashed') ctx.setLineDash([9 * s, 7 * s])
  ctx.beginPath()
  ctx.arc(p.x, p.y, r + 6 * s, 0, TAU)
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
  ctx.strokeStyle = SLICE_HALO
  ctx.lineWidth = 4 * s
  ctx.stroke()
  ctx.strokeStyle = NAVY
  ctx.lineWidth = 1.8 * s
  ctx.stroke()
}

export const deepSpace: Theme = {
  name: 'Deep space',
  outlines: { you: 'solid', foe: 'dashed', neutral: 'none' },
  colours,
  tokens: {
    '--fleet-background': NAVY,
    '--fleet-you': colours.you,
    '--fleet-foe': colours.foe,
    '--fleet-ink': INK,
    '--fleet-panel': PANEL,
    '--fleet-panel-edge': rings.you,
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

  drawPlanet(ctx, p, unit) {
    const s = sizeOf(unit)
    body(ctx, p, p.radius, s)
    outline(ctx, p, p.radius, s)
    haloText(ctx, String(p.ships), p.x, p.y, Math.max(14, p.radius * 0.55))
  },

  drawSelectedPlanet(ctx, p, unit) {
    const s = sizeOf(unit)
    const lift = 6 * s
    const picked = new Set(p.pick)
    const span = TAU / p.cut
    const offset = (i: number) => {
      const mid = TOP + (i + 0.5) * span
      return picked.has(i)
        ? { dx: Math.cos(mid) * lift, dy: Math.sin(mid) * lift }
        : { dx: 0, dy: 0 }
    }
    for (let i = 0; i < p.cut; i++) {
      const { dx, dy } = offset(i)
      ctx.save()
      ctx.translate(dx, dy)
      sector(ctx, p.x, p.y, p.radius + 4 * s, TOP + i * span, TOP + (i + 1) * span)
      ctx.clip()
      body(ctx, p, p.radius, s)
      ctx.restore()
    }
    const lines = Array.from({ length: p.cut }, (_, i) => i)
      .filter((i) => !(picked.has(i) && picked.has((i + p.cut - 1) % p.cut)))
      .map((i) => TOP + i * span)
    sliceLines(ctx, p, lines, s)
    for (const i of picked) {
      const { dx, dy } = offset(i)
      ctx.save()
      ctx.translate(dx, dy)
      ctx.strokeStyle = INK
      ctx.lineWidth = 2.5 * s
      ctx.lineJoin = 'round'
      sector(ctx, p.x, p.y, p.radius, TOP + i * span, TOP + (i + 1) * span)
      ctx.stroke()
      ctx.restore()
    }
    outline(ctx, p, p.radius + lift, s)
    haloText(ctx, String(p.ships), p.x, p.y + p.radius + lift + 22 * s, 17 * s)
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
        this.drawShipIcon(ctx, x + shipsWidth + gap + icon, r.y, icon, INK)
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
    ctx.strokeStyle = flash > 0 ? colours.foe : rings.you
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
