import { type SpriteDrawing } from '../spriteAtlas.ts'
import { DAMAGE_STAGES, type SideColours } from '../theme.ts'
import {
  fillCircle,
  INK,
  LAYERS,
  type Layer,
  mix,
  outline,
  OUTLINE,
  PAD,
  polygon,
  raised,
  SHINE,
  sideTones,
  stripes,
  TAU,
  type Tones,
} from './sprites.ts'

export const CANNON_FILL_LEVELS = 5
export const SHOT_VALUES = 8

const CANNON_RADIUS = 1
const BARREL_REACH = 1.75
const BARREL_THICKNESS = 0.8
const MUZZLE_THICKNESS = 1.02
const MUZZLE_LENGTH = 0.42
const HOPPER_RADIUS = 0.64
const BLOCK_HALF = 1
const BLOCK_CORNER = 0.32
const STUD_RADIUS = 0.42
const CORE_RADIUS = 1.5
const CRACK_WIDTH = 0.2

type Point = [number, number]

interface Look extends Tones {
  readonly light: string
  readonly hollow: string
  readonly load: string
}

function look(colour: string): Look {
  return {
    ...sideTones(colour),
    light: mix(colour, '#ffffff', 0.55),
    hollow: mix(colour, INK, 0.7),
    load: mix(colour, '#ffffff', 0.3),
  }
}

export function shotRadius(value: number): number {
  return 0.45 + 0.09 * (value - 1)
}

export function battleSprites(sides: SideColours): SpriteDrawing[] {
  return LAYERS.flatMap((layer) =>
    sides.flatMap((colour, side) => {
      const tones = look(colour)
      return [
        barrel(`cannonBarrel${side}.${layer}`, layer, tones, false),
        barrel(`cannonBarrel${side}.barrier.${layer}`, layer, tones, true),
        ...range(CANNON_FILL_LEVELS).flatMap((fill) => [
          cannon(`cannon${side}.${fill}.${layer}`, fill, layer, tones, false),
          cannon(`cannon${side}.${fill}.barrier.${layer}`, fill, layer, tones, true),
        ]),
        ...range(DAMAGE_STAGES.length).map((stage) =>
          block(`block${side}.${stage}.${layer}`, stage, layer, tones),
        ),
        ...range(DAMAGE_STAGES.length).map((stage) =>
          core(`core${side}.${stage}.${layer}`, stage, layer, tones),
        ),
        ...range(SHOT_VALUES).map((index) =>
          shot(`shot${side}.${index + 1}.${layer}`, index + 1, layer, tones),
        ),
      ]
    }),
  )
}

function range(length: number): number[] {
  return Array.from({ length }, (_, i) => i)
}

function barrel(name: string, layer: Layer, tones: Look, barrier: boolean): SpriteDrawing {
  const reach = BARREL_REACH + PAD
  return {
    name,
    width: 2 * reach,
    height: MUZZLE_THICKNESS + 2 * PAD,
    paint(c) {
      const inset = OUTLINE / 2
      const tube = () =>
        c.roundRect(
          0,
          -BARREL_THICKNESS / 2 + inset,
          BARREL_REACH - inset,
          BARREL_THICKNESS - OUTLINE,
          0.12,
        )
      const muzzle = () =>
        c.roundRect(
          BARREL_REACH - MUZZLE_LENGTH,
          -MUZZLE_THICKNESS / 2 + inset,
          MUZZLE_LENGTH - inset,
          MUZZLE_THICKNESS - OUTLINE,
          0.14,
        )
      if (layer !== 'face') {
        raised(
          c,
          () => {
            c.beginPath()
            tube()
            muzzle()
          },
          layer,
          tones,
        )
        return
      }
      c.beginPath()
      tube()
      c.fillStyle = tones.face
      c.fill()
      if (barrier) {
        stripes(
          c,
          () => {
            c.beginPath()
            tube()
          },
          BARREL_REACH,
        )
        c.beginPath()
        tube()
      }
      outline(c)
      c.beginPath()
      c.roundRect(0.4, -0.2, BARREL_REACH - MUZZLE_LENGTH - 0.5, 0.08, 0.04)
      c.fillStyle = SHINE
      c.fill()
      c.beginPath()
      muzzle()
      c.fillStyle = barrier ? tones.face : tones.shade
      c.fill()
      outline(c)
    },
  }
}

function cannon(
  name: string,
  fill: number,
  layer: Layer,
  tones: Look,
  barrier: boolean,
): SpriteDrawing {
  const size = 2 * (CANNON_RADIUS + PAD)
  const inner = CANNON_RADIUS - OUTLINE / 2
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
      shadedDisc(c, inner, CANNON_RADIUS, tones)
      if (barrier) stripes(c, trace, CANNON_RADIUS)
      trace()
      outline(c)
      fillCircle(c, 0, 0, HOPPER_RADIUS, tones.hollow)
      const level = fill / (CANNON_FILL_LEVELS - 1)
      if (level > 0) {
        c.save()
        c.beginPath()
        c.arc(0, 0, HOPPER_RADIUS, 0, TAU)
        c.clip()
        const top = HOPPER_RADIUS - 2 * HOPPER_RADIUS * level
        c.fillStyle = tones.load
        c.fillRect(-HOPPER_RADIUS, top, 2 * HOPPER_RADIUS, 2 * HOPPER_RADIUS)
        c.fillStyle = SHINE
        c.fillRect(-HOPPER_RADIUS, top, 2 * HOPPER_RADIUS, 0.1)
        c.restore()
      }
      c.beginPath()
      c.arc(0, 0, HOPPER_RADIUS, 0, TAU)
      c.lineWidth = OUTLINE * 0.75
      c.strokeStyle = INK
      c.stroke()
    },
  }
}

const BLOCK_CRACKS: readonly (readonly Point[])[][] = [
  [],
  [
    [
      [-0.3, -0.92],
      [0.05, -0.5],
      [-0.25, -0.1],
      [0.2, 0.3],
      [-0.05, 0.6],
      [0.15, 0.92],
    ],
  ],
  [
    [
      [-0.45, -0.9],
      [-0.2, -0.45],
      [-0.42, -0.1],
      [-0.05, 0.25],
      [-0.25, 0.9],
    ],
    [
      [0.9, -0.1],
      [0.45, 0.05],
      [0.3, 0.45],
      [-0.05, 0.25],
    ],
    [
      [-0.9, 0.35],
      [-0.5, 0.4],
    ],
  ],
]

const BLOCK_BITE: readonly Point[] = [
  [0.25, -1.2],
  [1.2, -1.2],
  [1.2, -0.15],
  [0.75, -0.3],
  [0.55, -0.7],
]

function block(name: string, stage: number, layer: Layer, tones: Look): SpriteDrawing {
  const size = 2 * (BLOCK_HALF + PAD)
  const half = BLOCK_HALF - OUTLINE / 2
  const bitten = stage === DAMAGE_STAGES.length - 1
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      const trace = () => {
        c.beginPath()
        c.roundRect(-half, -half, 2 * half, 2 * half, BLOCK_CORNER)
      }
      if (layer !== 'face') {
        raised(c, trace, layer, tones)
        if (bitten) bite(c, BLOCK_BITE)
        return
      }
      trace()
      c.fillStyle = tones.face
      c.fill()
      outline(c)
      c.beginPath()
      c.roundRect(-half + 0.22, -half + 0.16, 2 * half - 0.75, 0.1, 0.05)
      c.fillStyle = SHINE
      c.fill()
      if (!bitten) {
        fillCircle(c, 0.05, 0.08, STUD_RADIUS, tones.shade)
        fillCircle(c, 0, 0, STUD_RADIUS, tones.face)
        c.beginPath()
        c.arc(0, 0, STUD_RADIUS, 0, TAU)
        c.lineWidth = OUTLINE * 0.6
        c.strokeStyle = INK
        c.stroke()
      }
      cracks(c, BLOCK_CRACKS[stage]!)
      if (bitten) {
        bite(c, BLOCK_BITE)
        edgeOfBite(c, trace, BLOCK_BITE)
      }
    },
  }
}

const CORE_CRACKS: readonly (readonly Point[])[][] = [
  [],
  [
    [
      [-0.6, -1.25],
      [-0.35, -0.75],
      [-0.6, -0.4],
      [-0.2, 0.0],
    ],
    [
      [1.3, 0.55],
      [0.8, 0.45],
      [0.6, 0.8],
    ],
  ],
  [
    [
      [-0.6, -1.25],
      [-0.35, -0.75],
      [-0.6, -0.4],
      [-0.2, 0.0],
      [-0.45, 0.6],
      [-0.2, 1.3],
    ],
    [
      [1.3, 0.55],
      [0.8, 0.45],
      [0.6, 0.8],
      [0.1, 0.65],
      [-0.2, 0.0],
    ],
    [
      [-1.35, 0.3],
      [-0.9, 0.15],
      [-0.6, -0.4],
    ],
    [
      [0.2, -0.2],
      [0.55, -0.35],
    ],
  ],
]

const CORE_BITE: readonly Point[] = [
  [0.3, -1.8],
  [1.8, -1.8],
  [1.8, 0.1],
  [1.05, -0.15],
  [0.9, -0.75],
  [0.4, -0.9],
]

function core(name: string, stage: number, layer: Layer, tones: Look): SpriteDrawing {
  const size = 2 * (CORE_RADIUS + PAD)
  const inner = CORE_RADIUS - OUTLINE / 2
  const bitten = stage === DAMAGE_STAGES.length - 1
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
        if (bitten) bite(c, CORE_BITE)
        return
      }
      shadedDisc(c, inner, CORE_RADIUS, tones)
      trace()
      outline(c)
      fillCircle(c, 0.06, 0.08, 0.82, tones.shade)
      fillCircle(c, 0, 0, 0.78, tones.light)
      c.beginPath()
      c.arc(0, 0, 0.78, 0, TAU)
      c.lineWidth = OUTLINE * 0.75
      c.strokeStyle = INK
      c.stroke()
      fillCircle(c, 0, 0, 0.36, tones.face)
      c.beginPath()
      c.ellipse(-0.62, -0.68, 0.34, 0.18, -0.7, 0, TAU)
      c.fillStyle = SHINE
      c.fill()
      cracks(c, CORE_CRACKS[stage]!)
      if (bitten) {
        bite(c, CORE_BITE)
        edgeOfBite(c, trace, CORE_BITE)
      }
    },
  }
}

function shot(name: string, value: number, layer: Layer, tones: Look): SpriteDrawing {
  const radius = shotRadius(value)
  const size = 2 * (radius + PAD)
  const line = Math.min(OUTLINE, 0.1 + 0.02 * value)
  const outer = radius - line / 2
  const points: Point[] = range(10).map((i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5
    const reach = i % 2 === 0 ? outer : outer * 0.55
    return [Math.cos(angle) * reach, Math.sin(angle) * reach]
  })
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      const trace = () => polygon(c, points)
      c.lineJoin = 'round'
      if (layer !== 'face') {
        raised(c, trace, layer, tones)
        return
      }
      trace()
      c.fillStyle = tones.face
      c.fill()
      c.lineWidth = line
      c.strokeStyle = INK
      c.stroke()
      fillCircle(c, -outer * 0.12, -outer * 0.14, outer * 0.22, tones.light)
    },
  }
}

function shadedDisc(
  c: CanvasRenderingContext2D,
  inner: number,
  radius: number,
  tones: Tones,
): void {
  fillCircle(c, 0, 0, inner, tones.shade)
  c.save()
  c.beginPath()
  c.arc(0, 0, inner, 0, TAU)
  c.clip()
  fillCircle(c, -radius * 0.12, -radius * 0.14, inner * 0.9, tones.face)
  c.restore()
}

function cracks(c: CanvasRenderingContext2D, lines: readonly (readonly Point[])[]): void {
  c.lineWidth = CRACK_WIDTH
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.strokeStyle = INK
  for (const line of lines) {
    c.beginPath()
    for (const [x, y] of line) c.lineTo(x, y)
    c.stroke()
  }
}

function bite(c: CanvasRenderingContext2D, shape: readonly Point[]): void {
  c.globalCompositeOperation = 'destination-out'
  polygon(c, shape)
  c.fill()
  c.globalCompositeOperation = 'source-over'
}

function edgeOfBite(c: CanvasRenderingContext2D, trace: () => void, shape: readonly Point[]): void {
  c.save()
  trace()
  c.clip()
  polygon(c, shape)
  outline(c)
  c.restore()
}
