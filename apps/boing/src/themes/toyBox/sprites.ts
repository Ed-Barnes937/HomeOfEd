import { ARENA, MARBLE_RADIUS } from '../../engine/index.ts'
import { type SpriteDrawing } from '../spriteAtlas.ts'
import { type SideColours } from '../theme.ts'

export const LAYERS = ['shadow', 'edge', 'side', 'face'] as const
export type Layer = (typeof LAYERS)[number]

export const PEG_RADIUS = 0.5
export const WALL_END = 0.6
export const WALL_MIDDLE_OVERLAP = 0.05
export const DROPPER_CENTRE_Y = -0.75
export const PAD = 0.06
export const MARBLE_VALUES = [1, 2, 4, 8] as const
export const PICKUP_LENGTH = 8
export const PICKUP_END = 1.4
export const PICKUP_MIDDLE_OVERLAP = 0.05
export const PICKUP_KINDS = ['collector', 'doubler'] as const
export type PickupKind = (typeof PICKUP_KINDS)[number]

export const INK = '#2d2a3a'
const WHITE = '#ffffff'
const GOLD = '#ffc83a'
const TABLE = '#f3ead6'
const SHADOW = '#d6c8aa'
export const SHINE = 'rgba(255, 255, 255, 0.9)'
export const OUTLINE = 0.2
const WALL_THICKNESS = 0.6
const WALL_MIDDLE = 0.25
const PICKUP_HEIGHT = 4
const PICKUP_MIDDLE = 0.25
const STREAK_RADIUS = 1
const TAPE_INNER = 0.9
const TAPE_OUTER = 1.45
const STRIPE_WIDTH = 0.26
const TAPE = '#fbfaff'
export const STRIPE_PERIOD = 0.85
const REFUSED_MARK_SIZE = 2.6
const REFUSED_MARK_INK = 0.7
const REFUSED_RED = '#e0483e'
export const TAU = 2 * Math.PI

export interface Tones {
  readonly face: string
  readonly shade: string
  readonly base: string
}

export const NEUTRAL: Tones = { face: '#f7f5ff', shade: '#cdc8e2', base: '#9d96ba' }

export function sideTones(colour: string): Tones {
  return { face: colour, shade: mix(colour, INK, 0.2), base: mix(colour, INK, 0.45) }
}

const VALUE_LIGHTNESS = [-0.03, 0.05, 0.1, 0.18]
const VALUE_SATURATION = [-0.1, 0, 0.12, 0.25]
const LIGHTEST = 0.72

function marbleTones(colour: string, step: number): Tones {
  const face = relight(colour, VALUE_LIGHTNESS[step]!, VALUE_SATURATION[step]!)
  return { face, shade: mix(face, INK, 0.22), base: mix(face, INK, 0.45) }
}

export function toyBoxSprites(sides: SideColours): SpriteDrawing[] {
  return LAYERS.flatMap((layer) => [
    disc(`peg.${layer}`, PEG_RADIUS, layer, NEUTRAL),
    wallEnd(`wallEnd.${layer}`, layer, NEUTRAL),
    wallMiddle(`wallMiddle.${layer}`, layer, NEUTRAL),
    ...sides.flatMap((colour, side) => [
      dropper(`dropper${side}.${layer}`, layer, sideTones(colour)),
      ...PICKUP_KINDS.flatMap((kind) => pickupSlices(kind, side, layer, sideTones(colour))),
    ]),
    ...sides.flatMap((colour, side) =>
      MARBLE_VALUES.map((value, step) =>
        disc(
          `marble${side}x${value}.${layer}`,
          MARBLE_RADIUS,
          layer,
          marbleTones(colour, step),
          step,
        ),
      ),
    ),
  ]).concat(
    pegTape('pegTape'),
    badge('collectorBadge', collectorBadge),
    wallStripe('wallStripe'),
    badge('doublerBadge', doublerBadge),
    refusedMark('refusedMark'),
    sides.map((colour, side) => streakDot(`streak${side}`, colour)),
  )
}

export function paintBackdrop(pxPerStep: number): HTMLCanvasElement {
  const image = document.createElement('canvas')
  image.width = ARENA.width * pxPerStep
  image.height = ARENA.height * pxPerStep
  const c = image.getContext('2d')
  if (!c) throw new Error('could not paint the backdrop: no 2D canvas')
  c.scale(pxPerStep, pxPerStep)
  c.fillStyle = TABLE
  c.fillRect(0, 0, ARENA.width, ARENA.height)
  const glow = c.createRadialGradient(
    ARENA.width / 2,
    ARENA.height * 0.4,
    4,
    ARENA.width / 2,
    ARENA.height / 2,
    ARENA.width * 0.7,
  )
  glow.addColorStop(0, 'rgba(255, 252, 242, 0.7)')
  glow.addColorStop(1, 'rgba(214, 199, 168, 0.35)')
  c.fillStyle = glow
  c.fillRect(0, 0, ARENA.width, ARENA.height)
  c.fillStyle = 'rgba(45, 42, 58, 0.09)'
  for (let y = 4; y < ARENA.height; y += 4) {
    for (let x = 4; x < ARENA.width; x += 4) {
      c.beginPath()
      c.arc(x, y, 0.14, 0, TAU)
      c.fill()
    }
  }
  return image
}

function disc(name: string, radius: number, layer: Layer, tones: Tones, shine = 1): SpriteDrawing {
  const size = 2 * (radius + PAD)
  const inner = radius - OUTLINE / 2
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      const trace = () => {
        c.beginPath()
        c.arc(0, 0, inner, 0, TAU)
      }
      if (layer !== 'face') {
        raised(c, trace, layer, tones)
        return
      }
      fillCircle(c, 0, 0, inner, tones.shade)
      c.save()
      trace()
      c.clip()
      fillCircle(c, -radius * 0.16, -radius * 0.18, inner * 0.86, tones.face)
      if (shine === 2) band(c, inner, tones.face)
      if (shine >= 3) glow(c, inner, tones.face)
      c.restore()
      trace()
      outline(c)
      gloss(c, radius, shine)
    },
  }
}

function pegTape(name: string): SpriteDrawing {
  const edge = OUTLINE / 2
  const outer = TAPE_OUTER - edge / 2
  const inner = TAPE_INNER + edge / 2
  return {
    name,
    width: 2 * (TAPE_OUTER + PAD),
    height: 2 * (TAPE_OUTER + PAD),
    paint(c) {
      const ring = () => {
        c.beginPath()
        c.arc(0, 0, outer, 0, TAU)
        c.moveTo(inner, 0)
        c.arc(0, 0, inner, TAU, 0, true)
      }
      stripes(c, ring, TAPE_OUTER)
      ring()
      c.lineWidth = edge
      c.strokeStyle = INK
      c.stroke()
    },
  }
}

function gloss(c: CanvasRenderingContext2D, radius: number, shine: number): void {
  if (shine === 0 || shine === 2) return
  c.fillStyle = SHINE
  const grow = shine === 1 ? 1.8 : 1.6
  c.beginPath()
  c.ellipse(-radius * 0.3, -radius * 0.32, radius * 0.22 * grow, radius * 0.14 * grow, -0.7, 0, TAU)
  c.fill()
  if (shine >= 3) sparkle(c, radius * 0.12, radius * 0.02, radius * 0.3)
}

function band(c: CanvasRenderingContext2D, inner: number, colour: string): void {
  c.fillStyle = mix(colour, WHITE, 0.85)
  c.fillRect(-inner, -inner * 0.3, 2 * inner, inner * 0.6)
}

function glow(c: CanvasRenderingContext2D, inner: number, colour: string): void {
  const light = c.createRadialGradient(0, 0, 0, 0, 0, inner)
  light.addColorStop(0, 'rgba(255, 255, 240, 1)')
  light.addColorStop(0.35, withAlpha(mix(colour, WHITE, 0.55), 0.95))
  light.addColorStop(1, withAlpha(colour, 0))
  c.fillStyle = light
  c.fillRect(-inner, -inner, 2 * inner, 2 * inner)
}

function sparkle(c: CanvasRenderingContext2D, x: number, y: number, reach: number): void {
  const waist = reach * 0.22
  c.beginPath()
  c.moveTo(x, y - reach)
  c.quadraticCurveTo(x + waist * 0.3, y - waist * 0.3, x + reach, y)
  c.quadraticCurveTo(x + waist * 0.3, y + waist * 0.3, x, y + reach)
  c.quadraticCurveTo(x - waist * 0.3, y + waist * 0.3, x - reach, y)
  c.quadraticCurveTo(x - waist * 0.3, y - waist * 0.3, x, y - reach)
  c.fillStyle = WHITE
  c.fill()
}

export function raised(
  c: CanvasRenderingContext2D,
  trace: () => void,
  layer: Layer,
  tones: Tones,
): void {
  trace()
  c.lineWidth = OUTLINE
  c.lineJoin = 'round'
  if (layer === 'side') {
    c.fillStyle = tones.base
    c.fill()
    c.globalCompositeOperation = 'destination-out'
    c.stroke()
    c.globalCompositeOperation = 'source-over'
    return
  }
  const colour = layer === 'shadow' ? SHADOW : INK
  c.fillStyle = colour
  c.fill()
  c.strokeStyle = colour
  c.stroke()
}

export function stripes(c: CanvasRenderingContext2D, trace: () => void, reach: number): void {
  c.save()
  trace()
  c.clip()
  c.fillStyle = TAPE
  c.fill()
  c.beginPath()
  const reaches = Math.ceil((2 * reach) / STRIPE_PERIOD)
  for (let stripe = -reaches; stripe < reaches; stripe++) {
    const x = (stripe + 0.5) * STRIPE_PERIOD
    c.moveTo(x - reach, reach)
    c.lineTo(x + reach, -reach)
  }
  c.lineWidth = STRIPE_WIDTH
  c.lineCap = 'butt'
  c.strokeStyle = INK
  c.stroke()
  c.restore()
}

export function outline(c: CanvasRenderingContext2D): void {
  c.lineWidth = OUTLINE
  c.lineJoin = 'round'
  c.strokeStyle = INK
  c.stroke()
}

function wallEnd(name: string, layer: Layer, tones: Tones): SpriteDrawing {
  const width = WALL_END + PAD
  return {
    name,
    width,
    height: WALL_THICKNESS + 2 * PAD,
    paint(c) {
      const end = -width / 2 + PAD
      wallBody(c, end, end + 2, layer, tones, true)
    },
  }
}

function wallMiddle(name: string, layer: Layer, tones: Tones): SpriteDrawing {
  return {
    name,
    width: WALL_MIDDLE,
    height: WALL_THICKNESS + 2 * PAD,
    paint(c) {
      wallBody(c, -1, 1, layer, tones, false)
    },
  }
}

function wallStripe(name: string): SpriteDrawing {
  const half = WALL_THICKNESS / 2 - OUTLINE / 2
  return {
    name,
    width: STRIPE_PERIOD,
    height: WALL_THICKNESS,
    paint(c) {
      c.lineWidth = STRIPE_WIDTH
      c.strokeStyle = INK
      c.save()
      c.beginPath()
      c.rect(-STRIPE_PERIOD / 2, -half, STRIPE_PERIOD, 2 * half)
      c.clip()
      c.beginPath()
      c.moveTo(-half, half)
      c.lineTo(half, -half)
      c.stroke()
      c.restore()
    },
  }
}

function wallBody(
  c: CanvasRenderingContext2D,
  from: number,
  to: number,
  layer: Layer,
  tones: Tones,
  rounded: boolean,
): void {
  const half = WALL_THICKNESS / 2
  const inset = OUTLINE / 2
  const corner = rounded ? half - inset : 0
  const trace = () => {
    c.beginPath()
    c.roundRect(from + inset, -half + inset, to - from, 2 * (half - inset), corner)
  }
  if (layer !== 'face') {
    raised(c, trace, layer, tones)
    return
  }
  trace()
  c.fillStyle = tones.face
  c.fill()
  outline(c)
  c.beginPath()
  c.roundRect(from + 0.28, -0.07, to - from, 0.05, 0.025)
  c.fillStyle = SHINE
  c.fill()
}

const FUNNEL: readonly [number, number][] = [
  [-1.35, -1.5],
  [1.35, -1.5],
  [0.8, 0.05],
  [0.8, 0.5],
  [-0.8, 0.5],
  [-0.8, 0.05],
]

const HOLLOW: readonly [number, number][] = [
  [-0.98, -1.4],
  [0.98, -1.4],
  [0.48, 0.0],
  [-0.48, 0.0],
]

function dropper(name: string, layer: Layer, trim: Tones): SpriteDrawing {
  return {
    name,
    width: 3.4,
    height: 2.7,
    paint(c) {
      c.translate(0, -DROPPER_CENTRE_Y)
      const rim = () => c.roundRect(-1.6 + OUTLINE / 2, -2.0, 3.2 - OUTLINE, 0.6, 0.24)
      if (layer !== 'face') {
        const trace = () => {
          polygon(c, FUNNEL)
          rim()
        }
        raised(c, trace, layer, NEUTRAL)
        return
      }
      polygon(c, FUNNEL)
      c.fillStyle = NEUTRAL.face
      c.fill()
      outline(c)
      polygon(c, HOLLOW)
      c.fillStyle = NEUTRAL.shade
      c.fill()
      c.beginPath()
      rim()
      c.fillStyle = trim.face
      c.fill()
      outline(c)
      c.beginPath()
      c.roundRect(-1.3, -1.86, 1.5, 0.08, 0.04)
      c.fillStyle = SHINE
      c.fill()
    },
  }
}

const PICKUP_HALF = PICKUP_LENGTH / 2
const PICKUP_TOP = -PICKUP_HEIGHT / 2
const RIM_HEIGHT = 1.1

function pickupSlices(kind: PickupKind, side: number, layer: Layer, trim: Tones): SpriteDrawing[] {
  const paint = kind === 'collector' ? paintCollector : paintDoubler
  const height = PICKUP_HEIGHT + 2 * PAD
  const endCentre = PICKUP_HALF - (PICKUP_END - PAD) / 2
  const slice = (name: string, width: number, centre: number): SpriteDrawing => ({
    name: `${kind}${side}${name}.${layer}`,
    width,
    height,
    paint(c) {
      c.translate(-centre, 0)
      paint(c, layer, trim)
    },
  })
  return [
    slice('Left', PICKUP_END + PAD, -endCentre),
    slice('Middle', PICKUP_MIDDLE, 0),
    slice('Right', PICKUP_END + PAD, endCentre),
  ]
}

function paintCollector(c: CanvasRenderingContext2D, layer: Layer, trim: Tones): void {
  const inset = OUTLINE / 2
  const top = PICKUP_TOP + inset
  const bottom = -top
  const half = PICKUP_HALF - inset
  const foot = half - 0.7
  const tub = () => {
    c.beginPath()
    c.moveTo(-half + 0.2, top + RIM_HEIGHT / 2)
    c.lineTo(half - 0.2, top + RIM_HEIGHT / 2)
    c.lineTo(foot, bottom - 0.45)
    c.quadraticCurveTo(foot - 0.05, bottom, foot - 0.5, bottom)
    c.lineTo(-foot + 0.5, bottom)
    c.quadraticCurveTo(-foot + 0.05, bottom, -foot, bottom - 0.45)
    c.closePath()
  }
  const rim = () => c.roundRect(-half, top, 2 * half, RIM_HEIGHT, RIM_HEIGHT / 2)
  if (layer !== 'face') {
    raised(
      c,
      () => {
        tub()
        rim()
      },
      layer,
      NEUTRAL,
    )
    return
  }
  tub()
  c.fillStyle = NEUTRAL.face
  c.fill()
  outline(c)
  c.beginPath()
  c.roundRect(-half + 0.55, top + RIM_HEIGHT + 0.25, 2 * half - 1.1, 0.5, 0.25)
  c.fillStyle = NEUTRAL.shade
  c.fill()
  c.beginPath()
  rim()
  c.fillStyle = trim.face
  c.fill()
  outline(c)
  mouth(c, half, top)
}

function paintDoubler(c: CanvasRenderingContext2D, layer: Layer, trim: Tones): void {
  const inset = OUTLINE / 2
  const top = PICKUP_TOP + inset
  const half = PICKUP_HALF - inset
  const box = () => c.roundRect(-half, top, 2 * half, PICKUP_HEIGHT - OUTLINE, 0.9)
  if (layer !== 'face') {
    raised(
      c,
      () => {
        c.beginPath()
        box()
      },
      layer,
      NEUTRAL,
    )
    return
  }
  c.beginPath()
  box()
  c.fillStyle = NEUTRAL.face
  c.fill()
  outline(c)
  c.beginPath()
  c.roundRect(-half, top, 2 * half, RIM_HEIGHT, [0.9, 0.9, 0, 0])
  c.fillStyle = trim.face
  c.fill()
  outline(c)
  mouth(c, half, top)
  c.beginPath()
  c.roundRect(-half + 0.5, -top - 0.75, 2 * half - 1, 0.32, 0.16)
  c.fillStyle = NEUTRAL.shade
  c.fill()
}

function mouth(c: CanvasRenderingContext2D, half: number, top: number): void {
  c.beginPath()
  c.roundRect(-half + 0.5, top + 0.3, 2 * half - 1, RIM_HEIGHT - 0.6, (RIM_HEIGHT - 0.6) / 2)
  c.fillStyle = INK
  c.fill()
}

function refusedMark(name: string): SpriteDrawing {
  const reach = REFUSED_MARK_SIZE / 2 - REFUSED_MARK_INK / 2
  return {
    name,
    width: REFUSED_MARK_SIZE,
    height: REFUSED_MARK_SIZE,
    paint(c) {
      c.lineCap = 'round'
      for (const [width, colour] of [
        [REFUSED_MARK_INK, INK],
        [REFUSED_MARK_INK - OUTLINE * 1.5, REFUSED_RED],
      ] as const) {
        c.lineWidth = width
        c.strokeStyle = colour
        c.beginPath()
        c.moveTo(-reach, -reach)
        c.lineTo(reach, reach)
        c.moveTo(reach, -reach)
        c.lineTo(-reach, reach)
        c.stroke()
      }
    },
  }
}

function badge(name: string, paint: (c: CanvasRenderingContext2D) => void): SpriteDrawing {
  return { name, width: 4, height: PICKUP_HEIGHT, paint }
}

function collectorBadge(c: CanvasRenderingContext2D): void {
  chevron(c, 0, 0.55, 0.9, 1, NEUTRAL.shade)
}

function doublerBadge(c: CanvasRenderingContext2D): void {
  chevron(c, 0, 0.15, 1.05, -1, GOLD)
  chevron(c, 0, 1.15, 1.05, -1, GOLD)
}

function chevron(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  half: number,
  pointing: 1 | -1,
  fill: string,
): void {
  const depth = half * 0.55 * pointing
  c.beginPath()
  c.moveTo(x - half, y - depth / 2)
  c.lineTo(x, y + depth / 2)
  c.lineTo(x + half, y - depth / 2)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.lineWidth = 0.62
  c.strokeStyle = INK
  c.stroke()
  c.lineWidth = 0.3
  c.strokeStyle = fill
  c.stroke()
}

function streakDot(name: string, colour: string): SpriteDrawing {
  const size = 2 * STREAK_RADIUS
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      const glow = c.createRadialGradient(0, 0, 0, 0, 0, STREAK_RADIUS)
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
      glow.addColorStop(0.35, withAlpha(mix(colour, WHITE, 0.3), 0.85))
      glow.addColorStop(1, withAlpha(colour, 0))
      c.fillStyle = glow
      c.fillRect(-STREAK_RADIUS, -STREAK_RADIUS, size, size)
    },
  }
}

function withAlpha(hex: string, alpha: number): string {
  return `rgba(${channels(hex).join(', ')}, ${alpha})`
}

export function polygon(c: CanvasRenderingContext2D, points: readonly [number, number][]): void {
  c.beginPath()
  for (const [x, y] of points) c.lineTo(x, y)
  c.closePath()
}

export function fillCircle(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  fill: string,
): void {
  c.beginPath()
  c.arc(x, y, radius, 0, TAU)
  c.fillStyle = fill
  c.fill()
}

function channels(hex: string): number[] {
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
}

function relight(hex: string, lighter: number, richer: number): string {
  const [r, g, b] = channels(hex).map((value) => value / 255) as [number, number, number]
  const high = Math.max(r, g, b)
  const low = Math.min(r, g, b)
  const lightness = (high + low) / 2
  const spread = high - low
  const saturation = spread === 0 ? 0 : spread / (1 - Math.abs(2 * lightness - 1))
  const hue =
    spread === 0
      ? 0
      : high === r
        ? ((g - b) / spread + 6) % 6
        : high === g
          ? (b - r) / spread + 2
          : (r - g) / spread + 4
  const l = Math.min(Math.max(lightness, LIGHTEST), Math.max(0, lightness + lighter))
  const s = Math.min(1, Math.max(0, saturation + richer))
  const chroma = (1 - Math.abs(2 * l - 1)) * s
  const second = chroma * (1 - Math.abs((hue % 2) - 1))
  const rgb = [
    [chroma, second, 0],
    [second, chroma, 0],
    [0, chroma, second],
    [0, second, chroma],
    [second, 0, chroma],
    [chroma, 0, second],
  ][Math.floor(hue) % 6]!
  const toHex = (value: number) =>
    Math.round((value + l - chroma / 2) * 255)
      .toString(16)
      .padStart(2, '0')
  return `#${rgb.map(toHex).join('')}`
}

export function mix(from: string, to: string, amount: number): string {
  const a = channels(from)
  const b = channels(to)
  const mixed = a.map((value, i) => Math.round(value + (b[i]! - value) * amount))
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`
}
