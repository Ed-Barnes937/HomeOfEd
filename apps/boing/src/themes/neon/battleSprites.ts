import { type SpriteDrawing } from '../spriteAtlas.ts'
import { DAMAGE_STAGES, type SideColours } from '../theme.ts'
import { CANNON_FILL_LEVELS } from '../toyBox/battleSprites.ts'
import { mix, PAD, polygon } from '../toyBox/sprites.ts'
import {
  BARRIER,
  circle,
  halo,
  HOT,
  INSET,
  lit,
  LINE,
  NEON_LAYERS,
  type NeonLayer,
  TAPE_DASH,
  type Trace,
  tube,
  withAlpha,
} from './sprites.ts'

const CANNON_RADIUS = 1
const BARREL_REACH = 1.75
const BARREL_HALF = 0.3
const MUZZLE_HALF = 0.41
const MUZZLE_LENGTH = 0.42
const BARREL_FROM = 0.86
const HOPPER_RADIUS = 0.54
const CANNON_TAPE = 0.74
const BLOCK_HALF = 1
const BLOCK_CORNER = 0.3
const STUD_HALF = 0.36
const CORE_RADIUS = 1.5
const CORE_INNER = 0.78
const CORE_HEART = 0.3
const CRACK_WIDTH = 0.18
const DIMMED_BY_DAMAGE = [0, 0.12, 0.3]

type Point = [number, number]

export function neonBattleSprites(sides: SideColours): SpriteDrawing[] {
  return NEON_LAYERS.flatMap((layer) =>
    sides.flatMap((colour, side) => [
      barrel(`cannonBarrel${side}.${layer}`, layer, colour, false),
      barrel(`cannonBarrel${side}.barrier.${layer}`, layer, colour, true),
      ...range(CANNON_FILL_LEVELS).flatMap((fill) => [
        cannon(`cannon${side}.${fill}.${layer}`, fill, layer, colour, false),
        cannon(`cannon${side}.${fill}.barrier.${layer}`, fill, layer, colour, true),
      ]),
      ...range(DAMAGE_STAGES.length).map((stage) =>
        block(`block${side}.${stage}.${layer}`, stage, layer, colour),
      ),
      ...range(DAMAGE_STAGES.length).map((stage) =>
        core(`core${side}.${stage}.${layer}`, stage, layer, colour),
      ),
    ]),
  )
}

function range(length: number): number[] {
  return Array.from({ length }, (_, i) => i)
}

function dashed(c: CanvasRenderingContext2D, layer: NeonLayer, trace: Trace): void {
  c.setLineDash(TAPE_DASH)
  if (layer === 'shadow') halo(c, trace, BARRIER)
  else tube(c, trace, BARRIER, 0)
  c.setLineDash([])
}

function barrel(name: string, layer: NeonLayer, colour: string, barrier: boolean): SpriteDrawing {
  const reach = BARREL_REACH + PAD
  const end = BARREL_REACH - INSET
  const neck = BARREL_REACH - MUZZLE_LENGTH
  return {
    name,
    width: 2 * reach,
    height: 2 * (MUZZLE_HALF + INSET + PAD),
    paint(c) {
      const outline: Point[] = [
        [BARREL_FROM, -BARREL_HALF],
        [neck, -BARREL_HALF],
        [neck, -MUZZLE_HALF],
        [end, -MUZZLE_HALF],
        [end, MUZZLE_HALF],
        [neck, MUZZLE_HALF],
        [neck, BARREL_HALF],
        [BARREL_FROM, BARREL_HALF],
      ]
      lit(c, layer, () => polygon(c, outline), colour, 0.2)
      if (!barrier) return
      dashed(c, layer, () => {
        c.beginPath()
        c.moveTo(BARREL_FROM + 0.15, 0)
        c.lineTo(end - 0.15, 0)
      })
    },
  }
}

function cannon(
  name: string,
  fill: number,
  layer: NeonLayer,
  colour: string,
  barrier: boolean,
): SpriteDrawing {
  const size = 2 * (CANNON_RADIUS + PAD)
  const hopper = mix(colour, HOT, 0.35)
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      lit(c, layer, circle(c, CANNON_RADIUS - INSET), colour, 0.16)
      if (barrier) dashed(c, layer, circle(c, CANNON_TAPE))
      lit(c, layer, circle(c, HOPPER_RADIUS), hopper, 0)
      const level = fill / (CANNON_FILL_LEVELS - 1)
      if (level === 0 || layer === 'shadow') return
      const inside = HOPPER_RADIUS - LINE
      const top = inside - 2 * inside * level
      c.save()
      circle(c, inside)()
      c.clip()
      c.fillStyle = withAlpha(colour, 0.8)
      c.fillRect(-inside, top, 2 * inside, 2 * inside)
      c.fillStyle = HOT
      c.fillRect(-inside, top, 2 * inside, LINE * 0.8)
      c.restore()
    },
  }
}

const BLOCK_CRACKS: readonly (readonly Point[])[][] = [
  [],
  [
    [
      [-0.35, -1],
      [-0.1, -0.55],
      [-0.3, -0.2],
      [0.05, 0.2],
    ],
    [
      [1, 0.35],
      [0.6, 0.45],
      [0.45, 0.8],
    ],
  ],
  [
    [
      [-0.35, -1],
      [-0.1, -0.55],
      [-0.3, -0.2],
      [0.05, 0.2],
      [-0.2, 0.6],
      [0, 1],
    ],
    [
      [1, 0.35],
      [0.6, 0.45],
      [0.45, 0.8],
      [0.05, 0.2],
    ],
    [
      [-1, 0.3],
      [-0.55, 0.4],
    ],
  ],
]

const BLOCK_BITE: readonly Point[] = [
  [0.2, -1.2],
  [1.2, -1.2],
  [1.2, -0.1],
  [0.7, -0.3],
  [0.5, -0.75],
]

function block(name: string, stage: number, layer: NeonLayer, colour: string): SpriteDrawing {
  const size = 2 * (BLOCK_HALF + PAD)
  const half = BLOCK_HALF - INSET
  const bitten = stage === DAMAGE_STAGES.length - 1
  const tone = mix(colour, '#000000', DIMMED_BY_DAMAGE[stage]!)
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      const body = () => {
        c.beginPath()
        c.roundRect(-half, -half, 2 * half, 2 * half, BLOCK_CORNER)
      }
      lit(c, layer, body, tone, 0.18)
      if (!bitten) {
        const stud: Point[] = [
          [0, -STUD_HALF],
          [STUD_HALF, 0],
          [0, STUD_HALF],
          [-STUD_HALF, 0],
        ]
        lit(c, layer, () => polygon(c, stud), mix(tone, HOT, 0.35), 0.25)
      }
      broken(c, layer, BLOCK_CRACKS[stage]!, bitten ? BLOCK_BITE : undefined, body, tone)
    },
  }
}

const CORE_CRACKS: readonly (readonly Point[])[][] = [
  [],
  [
    [
      [-0.65, -1.4],
      [-0.35, -0.8],
      [-0.6, -0.4],
      [-0.2, 0],
    ],
    [
      [1.45, 0.55],
      [0.85, 0.45],
      [0.6, 0.85],
    ],
  ],
  [
    [
      [-0.65, -1.4],
      [-0.35, -0.8],
      [-0.6, -0.4],
      [-0.2, 0],
      [-0.45, 0.6],
      [-0.2, 1.45],
    ],
    [
      [1.45, 0.55],
      [0.85, 0.45],
      [0.6, 0.85],
      [0.1, 0.65],
      [-0.2, 0],
    ],
    [
      [-1.45, 0.3],
      [-0.9, 0.15],
      [-0.6, -0.4],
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

function core(name: string, stage: number, layer: NeonLayer, colour: string): SpriteDrawing {
  const size = 2 * (CORE_RADIUS + PAD)
  const bitten = stage === DAMAGE_STAGES.length - 1
  const tone = mix(colour, '#000000', DIMMED_BY_DAMAGE[stage]!)
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      const body = circle(c, CORE_RADIUS - INSET)
      lit(c, layer, body, tone, 0.16)
      lit(c, layer, circle(c, CORE_INNER), mix(tone, HOT, 0.3), 0.3)
      if (layer === 'face') {
        circle(c, CORE_HEART)()
        c.fillStyle = mix(tone, HOT, 0.6)
        c.fill()
      }
      broken(c, layer, CORE_CRACKS[stage]!, bitten ? CORE_BITE : undefined, body, tone)
    },
  }
}

function broken(
  c: CanvasRenderingContext2D,
  layer: NeonLayer,
  lines: readonly (readonly Point[])[],
  bite: readonly Point[] | undefined,
  body: Trace,
  colour: string,
): void {
  c.save()
  c.globalCompositeOperation = 'destination-out'
  c.lineWidth = layer === 'shadow' ? CRACK_WIDTH * 1.6 : CRACK_WIDTH
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.strokeStyle = '#000000'
  for (const line of lines) {
    c.beginPath()
    for (const [x, y] of line) c.lineTo(x, y)
    c.stroke()
  }
  if (bite) {
    polygon(c, bite)
    c.fillStyle = '#000000'
    c.fill()
  }
  c.restore()
  if (!bite || layer === 'shadow') return
  c.save()
  body()
  c.clip()
  c.setLineDash([0.12, 0.1])
  tube(c, () => polygon(c, bite), mix(colour, HOT, 0.2), 0, LINE * 0.7)
  c.restore()
}
