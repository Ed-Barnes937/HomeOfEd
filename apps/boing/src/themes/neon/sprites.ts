import { ARENA, MARBLE_RADIUS } from '../../engine/index.ts'
import { type SpriteDrawing } from '../spriteAtlas.ts'
import { type SideColours } from '../theme.ts'
import { SHOT_VALUES, shotRadius } from '../toyBox/battleSprites.ts'
import {
  DROPPER_CENTRE_Y,
  type Layer,
  MARBLE_VALUES,
  mix,
  PAD,
  PEG_RADIUS,
  PICKUP_END,
  PICKUP_KINDS,
  PICKUP_LENGTH,
  type PickupKind,
  polygon,
  STRIPE_PERIOD,
  TAU,
  WALL_END,
} from '../toyBox/sprites.ts'

export const NEON_LAYERS = ['shadow', 'face'] as const satisfies readonly Layer[]
export type NeonLayer = (typeof NEON_LAYERS)[number]

export const NIGHT = '#07060f'
const GRID = 'rgba(120, 130, 255, 0.08)'
const HAZE = 'rgba(70, 60, 150, 0.22)'
export const NEUTRAL = '#a9b3ff'
export const HOT = '#ffffff'
export const BARRIER = '#fff1c4'
const GOLD = '#ffd43a'
const REFUSED = '#ff4a5a'
const DARK = '#000000'

export const LINE = 0.08
export const INSET = 0.1
const GLOW_REACH = 2
const HALO: readonly (readonly [grow: number, alpha: number])[] = [
  [4, 0.14],
  [2.6, 0.24],
  [1.7, 0.42],
]

const WALL_THICKNESS = 0.6
const WALL_MIDDLE = 0.25
const PICKUP_HEIGHT = 4
const PICKUP_MIDDLE = 0.25
const RIM_HEIGHT = 1.1
const TAPE_RADIUS = 1.15
export const TAPE_DASH = [0.26, 0.16]
const STREAK_RADIUS = 1
const REFUSED_MARK_SIZE = 2.6

const MARBLE_FILL = [0.06, 0.12, 0.95, 1]
const MARBLE_DOT = [0, 0.34, 0, 0]
const MARBLE_HALO = [1.5, 1.75, 2.05, 2.4]
const MARBLE_HALO_ALPHA = [0.32, 0.44, 0.58, 0.75]
const MARBLE_CORE = [0, 0, 0, 0.66]
const SHOT_WAIST = 0.36
const SHOT_HALO = 2

export type Trace = () => void

export function neonSprites(sides: SideColours): SpriteDrawing[] {
  return NEON_LAYERS.flatMap((layer) => [
    peg(`peg.${layer}`, layer),
    wallEnd(`wallEnd.${layer}`, layer),
    wallMiddle(`wallMiddle.${layer}`, layer),
    ...sides.flatMap((colour, side) => [
      dropper(`dropper${side}.${layer}`, layer, colour),
      ...PICKUP_KINDS.flatMap((kind) => pickupSlices(kind, side, layer, colour)),
      ...MARBLE_VALUES.map((value, step) =>
        marble(`marble${side}x${value}.${layer}`, layer, colour, step),
      ),
      ...Array.from({ length: SHOT_VALUES }, (_, index) =>
        shot(`shot${side}.${index + 1}.${layer}`, index + 1, layer, colour),
      ),
    ]),
  ]).concat(
    pegTape('pegTape'),
    wallStripe('wallStripe'),
    badge('collectorBadge', (c) => chevron(c, 0.55, 0.9, 1, NEUTRAL)),
    badge('doublerBadge', (c) => {
      chevron(c, 0.15, 1.05, -1, GOLD)
      chevron(c, 1.15, 1.05, -1, GOLD)
    }),
    refusedMark('refusedMark'),
    sides.map((colour, side) => streakDot(`streak${side}`, colour)),
  )
}

export function paintNeonBackdrop(pxPerStep: number): HTMLCanvasElement {
  const image = document.createElement('canvas')
  image.width = ARENA.width * pxPerStep
  image.height = ARENA.height * pxPerStep
  const c = image.getContext('2d')
  if (!c) throw new Error('could not paint the backdrop: no 2D canvas')
  c.scale(pxPerStep, pxPerStep)
  c.fillStyle = NIGHT
  c.fillRect(0, 0, ARENA.width, ARENA.height)
  const haze = c.createRadialGradient(
    ARENA.width / 2,
    ARENA.height * 0.45,
    2,
    ARENA.width / 2,
    ARENA.height / 2,
    ARENA.width * 0.6,
  )
  haze.addColorStop(0, HAZE)
  haze.addColorStop(1, 'rgba(0, 0, 0, 0)')
  c.fillStyle = haze
  c.fillRect(0, 0, ARENA.width, ARENA.height)
  c.beginPath()
  for (let x = 4; x < ARENA.width; x += 4) {
    c.moveTo(x, 0)
    c.lineTo(x, ARENA.height)
  }
  for (let y = 4; y < ARENA.height; y += 4) {
    c.moveTo(0, y)
    c.lineTo(ARENA.width, y)
  }
  c.lineWidth = 0.05
  c.strokeStyle = GRID
  c.stroke()
  return image
}

export function halo(c: CanvasRenderingContext2D, trace: Trace, colour: string, width = LINE): void {
  c.lineJoin = 'round'
  c.lineCap = 'round'
  for (const [grow, alpha] of HALO) {
    trace()
    c.lineWidth = width * grow
    c.strokeStyle = withAlpha(colour, alpha)
    c.stroke()
  }
}

export function tube(
  c: CanvasRenderingContext2D,
  trace: Trace,
  colour: string,
  fill: number,
  width = LINE,
): void {
  trace()
  c.fillStyle = withAlpha(colour, fill)
  c.fill()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.lineWidth = width
  c.strokeStyle = colour
  c.stroke()
  c.lineWidth = width * 0.4
  c.strokeStyle = withAlpha(mix(colour, HOT, 0.65), 0.9)
  c.stroke()
}

export function lit(
  c: CanvasRenderingContext2D,
  layer: NeonLayer,
  trace: Trace,
  colour: string,
  fill: number,
): void {
  if (layer === 'shadow') halo(c, trace, colour)
  else tube(c, trace, colour, fill)
}

export function circle(c: CanvasRenderingContext2D, radius: number): Trace {
  return () => {
    c.beginPath()
    c.arc(0, 0, radius, 0, TAU)
  }
}

function peg(name: string, layer: NeonLayer): SpriteDrawing {
  const size = 2 * (PEG_RADIUS + PAD)
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      lit(c, layer, circle(c, PEG_RADIUS - LINE), NEUTRAL, 0.22)
    },
  }
}

function pegTape(name: string): SpriteDrawing {
  const size = 2 * (TAPE_RADIUS + GLOW_REACH * LINE + PAD)
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      c.setLineDash(TAPE_DASH)
      halo(c, circle(c, TAPE_RADIUS), BARRIER)
      tube(c, circle(c, TAPE_RADIUS), BARRIER, 0)
    },
  }
}

function wallBody(
  c: CanvasRenderingContext2D,
  from: number,
  to: number,
  layer: NeonLayer,
  rounded: boolean,
) {
  const half = WALL_THICKNESS / 2 - INSET
  const trace = () => {
    c.beginPath()
    c.roundRect(from + INSET, -half, to - from, 2 * half, rounded ? half : 0)
  }
  lit(c, layer, trace, NEUTRAL, 0.12)
}

function wallEnd(name: string, layer: NeonLayer): SpriteDrawing {
  const width = WALL_END + PAD
  return {
    name,
    width,
    height: WALL_THICKNESS + 2 * PAD,
    paint(c) {
      const end = -width / 2 + PAD
      wallBody(c, end, end + 2, layer, true)
    },
  }
}

function wallMiddle(name: string, layer: NeonLayer): SpriteDrawing {
  return {
    name,
    width: WALL_MIDDLE,
    height: WALL_THICKNESS + 2 * PAD,
    paint(c) {
      wallBody(c, -1, 1, layer, false)
    },
  }
}

function wallStripe(name: string): SpriteDrawing {
  const reach = WALL_THICKNESS / 2 - INSET - LINE
  return {
    name,
    width: STRIPE_PERIOD,
    height: WALL_THICKNESS,
    paint(c) {
      const dash = () => {
        c.beginPath()
        c.moveTo(-reach, reach)
        c.lineTo(reach, -reach)
      }
      halo(c, dash, BARRIER, LINE * 0.8)
      tube(c, dash, BARRIER, 0, LINE * 0.8)
    },
  }
}

const FUNNEL: readonly [number, number][] = [
  [-1.25, -1.42],
  [1.25, -1.42],
  [0.72, 0.02],
  [0.72, 0.4],
  [-0.72, 0.4],
  [-0.72, 0.02],
]

function dropper(name: string, layer: NeonLayer, colour: string): SpriteDrawing {
  return {
    name,
    width: 3.4,
    height: 2.7,
    paint(c) {
      c.translate(0, -DROPPER_CENTRE_Y)
      lit(c, layer, () => polygon(c, FUNNEL), NEUTRAL, 0.1)
      const rim = () => {
        c.beginPath()
        c.roundRect(-1.45, -1.95, 2.9, 0.5, 0.25)
      }
      lit(c, layer, rim, colour, 0.55)
    },
  }
}

const PICKUP_HALF = PICKUP_LENGTH / 2 - INSET
const PICKUP_TOP = -PICKUP_HEIGHT / 2 + INSET

function pickupSlices(
  kind: PickupKind,
  side: number,
  layer: NeonLayer,
  colour: string,
): SpriteDrawing[] {
  const paint = kind === 'collector' ? paintCollector : paintDoubler
  const height = PICKUP_HEIGHT + 2 * PAD
  const endCentre = PICKUP_LENGTH / 2 - (PICKUP_END - PAD) / 2
  const slice = (name: string, width: number, centre: number): SpriteDrawing => ({
    name: `${kind}${side}${name}.${layer}`,
    width,
    height,
    paint(c) {
      c.translate(-centre, 0)
      paint(c, layer, colour)
    },
  })
  return [
    slice('Left', PICKUP_END + PAD, -endCentre),
    slice('Middle', PICKUP_MIDDLE, 0),
    slice('Right', PICKUP_END + PAD, endCentre),
  ]
}

function paintCollector(c: CanvasRenderingContext2D, layer: NeonLayer, colour: string): void {
  const half = PICKUP_HALF
  const top = PICKUP_TOP
  const bottom = -top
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
  lit(c, layer, tub, NEUTRAL, 0.08)
  const rim = () => {
    c.beginPath()
    c.roundRect(-half, top, 2 * half, RIM_HEIGHT, RIM_HEIGHT / 2)
  }
  lit(c, layer, rim, colour, 0.55)
  if (layer === 'face') mouth(c, half, top)
}

function paintDoubler(c: CanvasRenderingContext2D, layer: NeonLayer, colour: string): void {
  const half = PICKUP_HALF
  const top = PICKUP_TOP
  const box = () => {
    c.beginPath()
    c.roundRect(-half, top, 2 * half, PICKUP_HEIGHT - 2 * INSET, 0.9)
  }
  lit(c, layer, box, NEUTRAL, 0.08)
  const band = () => {
    c.beginPath()
    c.roundRect(-half, top, 2 * half, RIM_HEIGHT, [0.9, 0.9, 0, 0])
  }
  lit(c, layer, band, colour, 0.55)
  if (layer === 'face') mouth(c, half, top)
}

function mouth(c: CanvasRenderingContext2D, half: number, top: number): void {
  c.beginPath()
  c.roundRect(-half + 0.5, top + 0.3, 2 * half - 1, RIM_HEIGHT - 0.6, (RIM_HEIGHT - 0.6) / 2)
  c.fillStyle = DARK
  c.fill()
}

function badge(name: string, paint: (c: CanvasRenderingContext2D) => void): SpriteDrawing {
  return { name, width: 4, height: PICKUP_HEIGHT, paint }
}

function chevron(
  c: CanvasRenderingContext2D,
  y: number,
  half: number,
  pointing: 1 | -1,
  colour: string,
): void {
  const depth = half * 0.55 * pointing
  const trace = () => {
    c.beginPath()
    c.moveTo(-half, y - depth / 2)
    c.lineTo(0, y + depth / 2)
    c.lineTo(half, y - depth / 2)
  }
  halo(c, trace, colour, 0.14)
  tube(c, trace, colour, 0, 0.14)
}

function marble(name: string, layer: NeonLayer, colour: string, step: number): SpriteDrawing {
  if (layer === 'shadow') {
    const reach = MARBLE_RADIUS * MARBLE_HALO[step]!
    return {
      name,
      width: 2 * reach,
      height: 2 * reach,
      paint(c) {
        const glow = c.createRadialGradient(0, 0, MARBLE_RADIUS * 0.8, 0, 0, reach)
        glow.addColorStop(0, withAlpha(colour, MARBLE_HALO_ALPHA[step]!))
        glow.addColorStop(1, withAlpha(colour, 0))
        c.fillStyle = glow
        c.fillRect(-reach, -reach, 2 * reach, 2 * reach)
        c.globalCompositeOperation = 'destination-out'
        circle(c, MARBLE_RADIUS - 2 * LINE)()
        c.fill()
      },
    }
  }
  const size = 2 * (MARBLE_RADIUS + PAD)
  const ring = MARBLE_RADIUS - LINE
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      tube(c, circle(c, ring), mix(colour, HOT, 0.1 * step), MARBLE_FILL[step]!, LINE * 1.4)
      const dot = MARBLE_DOT[step]!
      if (dot > 0) {
        circle(c, MARBLE_RADIUS * dot)()
        c.fillStyle = colour
        c.fill()
      }
      const core = MARBLE_CORE[step]!
      if (core > 0) {
        const light = c.createRadialGradient(0, 0, 0, 0, 0, MARBLE_RADIUS * core)
        light.addColorStop(0, HOT)
        light.addColorStop(0.6, withAlpha(mix(colour, HOT, 0.7), 0.9))
        light.addColorStop(1, withAlpha(colour, 0))
        circle(c, MARBLE_RADIUS * core)()
        c.fillStyle = light
        c.fill()
      }
    },
  }
}

function shot(name: string, value: number, layer: NeonLayer, colour: string): SpriteDrawing {
  const radius = shotRadius(value)
  if (layer === 'shadow') {
    const reach = radius * SHOT_HALO
    return {
      name,
      width: 2 * reach,
      height: 2 * reach,
      paint(c) {
        const glow = c.createRadialGradient(0, 0, radius * 0.3, 0, 0, reach)
        glow.addColorStop(0, withAlpha(colour, 0.55))
        glow.addColorStop(1, withAlpha(colour, 0))
        c.fillStyle = glow
        c.fillRect(-reach, -reach, 2 * reach, 2 * reach)
      },
    }
  }
  const size = 2 * (radius + PAD)
  const reach = radius - LINE / 2
  const waist = reach * SHOT_WAIST
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      c.beginPath()
      c.moveTo(0, -reach)
      c.quadraticCurveTo(waist * 0.4, -waist * 0.4, reach, 0)
      c.quadraticCurveTo(waist * 0.4, waist * 0.4, 0, reach)
      c.quadraticCurveTo(-waist * 0.4, waist * 0.4, -reach, 0)
      c.quadraticCurveTo(-waist * 0.4, -waist * 0.4, 0, -reach)
      c.fillStyle = mix(colour, HOT, 0.15)
      c.fill()
      c.lineWidth = LINE * 0.6
      c.lineJoin = 'round'
      c.strokeStyle = mix(colour, HOT, 0.5)
      c.stroke()
      circle(c, reach * 0.3)()
      c.fillStyle = HOT
      c.fill()
    },
  }
}

function streakDot(name: string, colour: string): SpriteDrawing {
  const size = 2 * STREAK_RADIUS
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      const glow = c.createRadialGradient(0, 0, 0, 0, 0, STREAK_RADIUS)
      glow.addColorStop(0, withAlpha(mix(colour, HOT, 0.6), 0.9))
      glow.addColorStop(0.4, withAlpha(colour, 0.55))
      glow.addColorStop(1, withAlpha(colour, 0))
      c.fillStyle = glow
      c.fillRect(-STREAK_RADIUS, -STREAK_RADIUS, size, size)
    },
  }
}

function refusedMark(name: string): SpriteDrawing {
  const reach = REFUSED_MARK_SIZE / 2 - 0.45
  return {
    name,
    width: REFUSED_MARK_SIZE,
    height: REFUSED_MARK_SIZE,
    paint(c) {
      const cross = () => {
        c.beginPath()
        c.moveTo(-reach, -reach)
        c.lineTo(reach, reach)
        c.moveTo(reach, -reach)
        c.lineTo(-reach, reach)
      }
      halo(c, cross, REFUSED, 0.2)
      tube(c, cross, REFUSED, 0, 0.2)
    },
  }
}

function channels(hex: string): number[] {
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
}

export function withAlpha(hex: string, alpha: number): string {
  return `rgba(${channels(hex).join(', ')}, ${alpha})`
}
