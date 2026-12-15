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

export const INK = '#2d2a3a'
const TABLE = '#f3ead6'
const SHADOW = '#d6c8aa'
export const SHINE = 'rgba(255, 255, 255, 0.9)'
export const OUTLINE = 0.2
const WALL_THICKNESS = 0.6
const WALL_MIDDLE = 0.25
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

export function toyBoxSprites(sides: SideColours): SpriteDrawing[] {
  return LAYERS.flatMap((layer) => [
    disc(`peg.${layer}`, PEG_RADIUS, layer, NEUTRAL),
    wallEnd(`wallEnd.${layer}`, layer, NEUTRAL),
    wallMiddle(`wallMiddle.${layer}`, layer, NEUTRAL),
    dropper(`dropper.${layer}`, layer, NEUTRAL),
    ...sides.map((colour, side) =>
      disc(`marble${side}.${layer}`, MARBLE_RADIUS, layer, sideTones(colour)),
    ),
  ])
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

function disc(name: string, radius: number, layer: Layer, tones: Tones): SpriteDrawing {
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
      c.restore()
      trace()
      outline(c)
      c.beginPath()
      c.ellipse(-radius * 0.3, -radius * 0.32, radius * 0.22, radius * 0.14, -0.7, 0, TAU)
      c.fillStyle = SHINE
      c.fill()
    },
  }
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

function dropper(name: string, layer: Layer, tones: Tones): SpriteDrawing {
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
        raised(c, trace, layer, tones)
        return
      }
      polygon(c, FUNNEL)
      c.fillStyle = tones.face
      c.fill()
      outline(c)
      polygon(c, HOLLOW)
      c.fillStyle = tones.shade
      c.fill()
      c.beginPath()
      rim()
      c.fillStyle = tones.face
      c.fill()
      outline(c)
      c.beginPath()
      c.roundRect(-1.3, -1.86, 1.5, 0.08, 0.04)
      c.fillStyle = SHINE
      c.fill()
    },
  }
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

export function mix(from: string, to: string, amount: number): string {
  const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
  const a = channels(from)
  const b = channels(to)
  const mixed = a.map((value, i) => Math.round(value + (b[i]! - value) * amount))
  return `rgb(${mixed.join(', ')})`
}
