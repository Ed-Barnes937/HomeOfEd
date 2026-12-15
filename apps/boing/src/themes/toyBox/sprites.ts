import { ARENA, MARBLE_RADIUS } from '../../engine/index.ts'
import { type SpriteDrawing } from '../spriteAtlas.ts'
import { type SideColours } from '../theme.ts'

export const LAYERS = ['shadow', 'base', 'face'] as const
export type Layer = (typeof LAYERS)[number]

export const PEG_RADIUS = 0.5
export const WALL_END = 0.6
export const WALL_MIDDLE_OVERLAP = 0.05
export const DROPPER_CENTRE_Y = -0.75
export const PAD = 0.06

const INK = '#2d2a3a'
const TABLE = '#f3ead6'
const SHADOW = '#ddd1b7'
const SHINE = 'rgba(255, 255, 255, 0.85)'
const OUTLINE = 0.13
const WALL_THICKNESS = 0.6
const WALL_MIDDLE = 0.25
const TAU = 2 * Math.PI

interface Tones {
  readonly face: string
  readonly shade: string
  readonly base: string
}

const NEUTRAL: Tones = { face: '#fffdf6', shade: '#ece3cf', base: '#cfc3a8' }

function sideTones(colour: string): Tones {
  return { face: colour, shade: mix(colour, INK, 0.16), base: mix(colour, INK, 0.42) }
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
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      const inner = radius - OUTLINE / 2
      if (layer === 'shadow') {
        fillCircle(c, 0, 0, radius, SHADOW)
        return
      }
      if (layer === 'base') {
        fillCircle(c, 0, 0, inner, tones.base)
      } else {
        fillCircle(c, 0, 0, inner, tones.shade)
        c.save()
        c.beginPath()
        c.arc(0, 0, inner, 0, TAU)
        c.clip()
        fillCircle(c, -radius * 0.14, -radius * 0.16, inner * 0.9, tones.face)
        c.restore()
      }
      c.beginPath()
      c.arc(0, 0, inner, 0, TAU)
      c.lineWidth = OUTLINE
      c.strokeStyle = INK
      c.stroke()
      if (layer === 'face') {
        c.beginPath()
        c.ellipse(-radius * 0.34, -radius * 0.36, radius * 0.24, radius * 0.15, -0.7, 0, TAU)
        c.fillStyle = SHINE
        c.fill()
      }
    },
  }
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
  const corner = rounded ? 0.18 : 0
  if (layer === 'shadow') {
    c.beginPath()
    c.roundRect(from, -half, to - from, 2 * half, corner)
    c.fillStyle = SHADOW
    c.fill()
    return
  }
  const inset = OUTLINE / 2
  c.beginPath()
  c.roundRect(from + inset, -half + inset, to - from, 2 * (half - inset), corner)
  c.fillStyle = layer === 'face' ? tones.face : tones.base
  c.fill()
  c.lineWidth = OUTLINE
  c.strokeStyle = INK
  c.stroke()
  if (layer === 'face') {
    c.beginPath()
    c.roundRect(from + 0.22, -0.05, to - from, 0.1, 0.05)
    c.fillStyle = SHINE
    c.fill()
  }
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
  [-1.0, -1.5],
  [1.0, -1.5],
  [0.5, 0.05],
  [-0.5, 0.05],
]

function dropper(name: string, layer: Layer, tones: Tones): SpriteDrawing {
  return {
    name,
    width: 3.4,
    height: 2.7,
    paint(c) {
      c.translate(0, -DROPPER_CENTRE_Y)
      const outlined = (fill: string) => {
        c.fillStyle = fill
        c.fill()
        c.lineWidth = OUTLINE
        c.lineJoin = 'round'
        c.strokeStyle = INK
        c.stroke()
      }
      const rim = () => {
        c.beginPath()
        c.roundRect(-1.6 + OUTLINE / 2, -2.0, 3.2 - OUTLINE, 0.6, 0.22)
      }
      if (layer === 'shadow') {
        c.fillStyle = SHADOW
        polygon(c, FUNNEL)
        c.fill()
        rim()
        c.fill()
        return
      }
      polygon(c, FUNNEL)
      outlined(layer === 'face' ? tones.face : tones.base)
      if (layer === 'face') {
        polygon(c, HOLLOW)
        c.fillStyle = tones.shade
        c.fill()
      }
      rim()
      outlined(layer === 'face' ? tones.face : tones.base)
      if (layer === 'face') {
        c.beginPath()
        c.roundRect(-1.3, -1.85, 1.6, 0.1, 0.05)
        c.fillStyle = SHINE
        c.fill()
      }
    },
  }
}

function polygon(c: CanvasRenderingContext2D, points: readonly [number, number][]): void {
  c.beginPath()
  for (const [x, y] of points) c.lineTo(x, y)
  c.closePath()
}

function fillCircle(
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

function mix(from: string, to: string, amount: number): string {
  const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
  const a = channels(from)
  const b = channels(to)
  const mixed = a.map((value, i) => Math.round(value + (b[i]! - value) * amount))
  return `rgb(${mixed.join(', ')})`
}
