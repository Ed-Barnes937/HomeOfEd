import { type SpriteDrawing } from '../spriteAtlas.ts'
import { DAMAGE_STAGES, type SideColours } from '../theme.ts'
import {
  CARD_DARK,
  CARD_LIGHT,
  circle,
  CREAM,
  GOLD,
  INK,
  mix,
  PAPER,
  PAPER_LIGHT,
  PAPER_SHADE,
  paperTop,
  polygon,
  stacked,
  sticker,
  type Trace,
} from './paper.ts'
import { sliced } from './slices.ts'
import { layeredDisc, STICKER_BORDER, tapeRing } from './sprites.ts'

export const POOL_STEPS = [1, 2, 4, 8, 16, 32] as const
export const CANNON_FILLS = POOL_STEPS.length + 1
export const SPINNER_END = 0.6
export const TRACK_DOT = 0.13
export const ARROW_LENGTH = 0.8

const CANNON_RADIUS = 1
const BARREL_REACH = 1.75
const BARREL_THICKNESS = 0.8
const MUZZLE_LENGTH = 0.34
const HOPPER_RADIUS = 0.64
const BLOCK_HALF = 1
const BLOCK_CORNER = 0.3
const CORE_RADIUS = 1.5
const BUMPER_RADIUS = 1.2
const SPINNER_DESIGN_LENGTH = 4
const SPINNER_THICKNESS = 0.6
const BRAD_RADIUS = 0.3
const TAPE_GAP = 0.1
const TAPE_WIDTH = 0.5
const TEAR_FRINGE = 0.26
const TEAR_WIDTH = 0.13

type Point = readonly [number, number]

export function battleSprites(sides: SideColours): SpriteDrawing[] {
  return [
    tapeRing('cannonTape', CANNON_RADIUS + TAPE_GAP, CANNON_RADIUS + TAPE_GAP + TAPE_WIDTH),
    tapeRing('bumperTape', BUMPER_RADIUS + TAPE_GAP, BUMPER_RADIUS + TAPE_GAP + TAPE_WIDTH),
    ...stacked({
      name: 'bumper',
      width: 2 * BUMPER_RADIUS,
      height: 2 * BUMPER_RADIUS,
      trace: circle(0, 0, BUMPER_RADIUS),
      face: bumperFace,
    }),
    ...sliced({
      name: 'spinner',
      length: SPINNER_DESIGN_LENGTH,
      thickness: SPINNER_THICKNESS,
      end: SPINNER_END,
      trace: spinnerTrace,
      face: spinnerFace,
    }),
    spinnerHub('spinnerHub'),
    trackDot('spinnerTrack'),
    arrowHead('spinnerArrow'),
    ...sides.flatMap((colour, side) => [
      ...stacked({
        name: `cannonBarrel${side}`,
        width: 2 * BARREL_REACH,
        height: BARREL_THICKNESS,
        trace: barrelTrace,
        face: (c) => barrelFace(c, colour),
      }),
      ...range(CANNON_FILLS).flatMap((fill) =>
        stacked({
          name: `cannon${side}.${fill}`,
          width: 2 * CANNON_RADIUS,
          height: 2 * CANNON_RADIUS,
          trace: circle(0, 0, CANNON_RADIUS),
          face: (c) => cannonFace(c, colour, fill / (CANNON_FILLS - 1)),
        }),
      ),
      ...range(DAMAGE_STAGES.length).flatMap((stage) =>
        stacked({
          name: `block${side}.${stage}`,
          width: 2 * BLOCK_HALF,
          height: 2 * BLOCK_HALF,
          trace: blockTrace,
          face: (c) => blockFace(c, colour, stage),
          ...(isLastStage(stage) ? { cut: polygon(BLOCK_BITE) } : {}),
        }),
      ),
      ...range(DAMAGE_STAGES.length).flatMap((stage) =>
        stacked({
          name: `core${side}.${stage}`,
          width: 2 * CORE_RADIUS,
          height: 2 * CORE_RADIUS,
          trace: circle(0, 0, CORE_RADIUS),
          face: (c) => coreFace(c, colour, stage),
          ...(isLastStage(stage) ? { cut: polygon(CORE_BITE) } : {}),
        }),
      ),
    ]),
  ]
}

function range(length: number): number[] {
  return Array.from({ length }, (_, at) => at)
}

function isLastStage(stage: number): boolean {
  return stage === DAMAGE_STAGES.length - 1
}

function lighter(colour: string): string {
  return mix(colour, CREAM, 0.45)
}

function darker(colour: string): string {
  return mix(colour, INK, 0.3)
}

function barrelTrace(c: CanvasRenderingContext2D): void {
  c.beginPath()
  c.roundRect(0, -BARREL_THICKNESS / 2, BARREL_REACH, BARREL_THICKNESS, 0.16)
}

function barrelFace(c: CanvasRenderingContext2D, colour: string): void {
  paperTop(c, barrelTrace, darker(colour))
  sticker(
    c,
    (inner) => {
      inner.beginPath()
      inner.roundRect(
        BARREL_REACH - MUZZLE_LENGTH - 0.08,
        -BARREL_THICKNESS / 2 + 0.1,
        MUZZLE_LENGTH,
        BARREL_THICKNESS - 0.2,
        0.08,
      )
    },
    CREAM,
  )
}

function cannonFace(c: CanvasRenderingContext2D, colour: string, level: number): void {
  const hopper = circle(0, 0, HOPPER_RADIUS)
  paperTop(c, circle(0, 0, CANNON_RADIUS), colour)
  sticker(c, circle(0.03, 0.05, HOPPER_RADIUS + 0.04), withShade(colour))
  sticker(c, hopper, mix(colour, INK, 0.7))
  if (level > 0) {
    const top = HOPPER_RADIUS - 2 * HOPPER_RADIUS * level
    c.save()
    hopper(c)
    c.clip()
    c.fillStyle = lighter(colour)
    c.fillRect(-HOPPER_RADIUS, top, 2 * HOPPER_RADIUS, 2 * HOPPER_RADIUS)
    c.fillStyle = CREAM
    c.fillRect(-HOPPER_RADIUS, top, 2 * HOPPER_RADIUS, 0.09)
    c.restore()
  }
}

function withShade(colour: string): string {
  return mix(colour, INK, 0.5)
}

function blockTrace(c: CanvasRenderingContext2D): void {
  c.beginPath()
  c.roundRect(-BLOCK_HALF, -BLOCK_HALF, 2 * BLOCK_HALF, 2 * BLOCK_HALF, BLOCK_CORNER)
}

function blockFace(c: CanvasRenderingContext2D, colour: string, stage: number): void {
  paperTop(c, blockTrace, colour)
  const inner: Trace = (shape) => {
    shape.beginPath()
    shape.roundRect(-0.5, -0.5, 1, 1, 0.14)
  }
  c.save()
  c.translate(0.03, 0.05)
  sticker(c, inner, withShade(colour))
  c.restore()
  paperTop(c, inner, lighter(colour))
  tears(c, blockTrace, BLOCK_TEARS[stage]!)
  if (isLastStage(stage)) tears(c, blockTrace, [BLOCK_BITE])
}

function coreFace(c: CanvasRenderingContext2D, colour: string, stage: number): void {
  paperTop(c, circle(0, 0, CORE_RADIUS), colour)
  layeredDisc(c, 0.93, lighter(colour))
  paperTop(c, circle(0, 0, 0.93), lighter(colour))
  layeredDisc(c, 0.36, darker(colour))
  tears(c, circle(0, 0, CORE_RADIUS), CORE_TEARS[stage]!)
  if (isLastStage(stage)) tears(c, circle(0, 0, CORE_RADIUS), [CORE_BITE])
}

function tears(c: CanvasRenderingContext2D, within: Trace, lines: readonly (readonly Point[])[]) {
  c.save()
  within(c)
  c.clip()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  for (const [width, colour] of [
    [TEAR_FRINGE, PAPER_LIGHT],
    [TEAR_WIDTH, CARD_DARK],
  ] as const) {
    c.lineWidth = width
    c.strokeStyle = colour
    for (const line of lines) {
      c.beginPath()
      for (const [x, y] of line) c.lineTo(x, y)
      c.stroke()
    }
  }
  c.restore()
}

const BLOCK_TEARS: readonly (readonly (readonly Point[])[])[] = [
  [],
  [
    [
      [-1.1, -0.35],
      [-0.6, -0.15],
      [-0.25, -0.45],
      [0.25, -0.1],
    ],
    [
      [0.35, 1.1],
      [0.5, 0.6],
      [0.2, 0.25],
    ],
  ],
  [
    [
      [-1.1, -0.35],
      [-0.6, -0.15],
      [-0.25, -0.45],
      [0.25, -0.1],
      [0.05, 0.3],
    ],
    [
      [0.35, 1.1],
      [0.5, 0.6],
      [0.2, 0.25],
      [0.6, -0.05],
    ],
    [
      [-1.1, 0.55],
      [-0.6, 0.4],
      [-0.4, 0.75],
      [-0.1, 0.6],
    ],
  ],
]

const BLOCK_BITE: readonly Point[] = [
  [0.2, -1.2],
  [1.2, -1.2],
  [1.2, -0.1],
  [0.85, -0.3],
  [0.75, -0.6],
  [0.45, -0.55],
]

const CORE_TEARS: readonly (readonly (readonly Point[])[])[] = [
  [],
  [
    [
      [-1.6, -0.3],
      [-1.1, -0.2],
      [-0.8, -0.5],
      [-0.35, -0.3],
    ],
    [
      [0.2, 1.6],
      [0.35, 1.05],
      [0.05, 0.75],
    ],
  ],
  [
    [
      [-1.6, -0.3],
      [-1.1, -0.2],
      [-0.8, -0.5],
      [-0.35, -0.3],
      [-0.2, 0.15],
    ],
    [
      [0.2, 1.6],
      [0.35, 1.05],
      [0.05, 0.75],
      [0.45, 0.4],
      [0.9, 0.5],
    ],
    [
      [-1.2, 1.1],
      [-0.75, 0.75],
      [-0.85, 0.35],
    ],
  ],
]

const CORE_BITE: readonly Point[] = [
  [0.3, -1.8],
  [1.8, -1.8],
  [1.8, 0.1],
  [1.2, -0.05],
  [1.0, -0.5],
  [0.6, -0.6],
  [0.5, -1.0],
]

function bumperFace(c: CanvasRenderingContext2D): void {
  paperTop(c, circle(0, 0, BUMPER_RADIUS), PAPER)
  c.beginPath()
  c.arc(0, 0, 0.88, 0, 2 * Math.PI)
  c.lineWidth = 0.2
  c.strokeStyle = PAPER_SHADE
  c.stroke()
  layeredDisc(c, 0.58, CARD_LIGHT)
  paperTop(c, circle(0, 0, 0.58), CARD_LIGHT)
  sticker(c, circle(0, 0, 0.2), CREAM)
}

function spinnerTrace(c: CanvasRenderingContext2D): void {
  const half = SPINNER_DESIGN_LENGTH / 2
  c.beginPath()
  c.roundRect(-half, -SPINNER_THICKNESS / 2, 2 * half, SPINNER_THICKNESS, SPINNER_THICKNESS / 2)
}

function spinnerFace(c: CanvasRenderingContext2D): void {
  paperTop(c, spinnerTrace, PAPER_LIGHT)
  sticker(
    c,
    (inner) => {
      inner.beginPath()
      inner.rect(-SPINNER_DESIGN_LENGTH / 2 + 0.35, -0.06, SPINNER_DESIGN_LENGTH - 0.7, 0.12)
    },
    CARD_LIGHT,
  )
}

function spinnerHub(name: string): SpriteDrawing {
  const size = 2 * (BRAD_RADIUS + 0.1)
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      sticker(c, circle(0.03, 0.05, BRAD_RADIUS), 'rgba(56, 50, 61, 0.35)')
      sticker(c, circle(0, 0, BRAD_RADIUS), GOLD)
      sticker(c, circle(-0.08, -0.08, BRAD_RADIUS * 0.4), mix(GOLD, CREAM, 0.6))
    },
  }
}

function trackDot(name: string): SpriteDrawing {
  const size = 2 * (TRACK_DOT + STICKER_BORDER)
  return {
    name,
    width: size,
    height: size,
    paint: (c) => sticker(c, circle(0, 0, TRACK_DOT), PAPER_SHADE),
  }
}

function arrowHead(name: string): SpriteDrawing {
  const half = ARROW_LENGTH / 2
  return {
    name,
    width: ARROW_LENGTH + 2 * STICKER_BORDER,
    height: ARROW_LENGTH + 2 * STICKER_BORDER,
    paint: (c) =>
      sticker(
        c,
        polygon([
          [half, 0],
          [-half, -half],
          [-half * 0.4, 0],
          [-half, half],
        ]),
        PAPER_SHADE,
      ),
  }
}
