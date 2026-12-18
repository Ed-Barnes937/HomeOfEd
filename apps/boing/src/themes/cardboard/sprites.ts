import { MARBLE_RADIUS } from '../../engine/index.ts'
import { MARBLE_VALUES, SHOT_SIZES } from '../everythingDrawn.ts'
import { type SpriteDrawing } from '../spriteAtlas.ts'
import { type SideColours } from '../theme.ts'
import {
  CARD_DARK,
  circle,
  CREAM,
  GOLD,
  INK,
  mix,
  PAPER,
  PAPER_SHADE,
  paintShadow,
  paperTop,
  polygon,
  REFUSED_RED,
  SHADOW_SPREAD,
  stacked,
  star,
  sticker,
  TAU,
  type Trace,
  withAlpha,
} from './paper.ts'
import { sliced } from './slices.ts'

export const PEG_RADIUS = 0.5
export const WALL_THICKNESS = 0.6
export const WALL_END = 0.6
export const DROPPER_CENTRE_Y = -0.75
export const PICKUP_LENGTH = 8
export const PICKUP_HEIGHT = 4
export const PICKUP_END = 1.4
export const PICKUP_KINDS = ['collector', 'doubler'] as const
export type PickupKind = (typeof PICKUP_KINDS)[number]
export const TAPE_PERIOD = 0.85
export const SHOT_GROWTH = 0.09
export const SHOT_SMALLEST = 0.45

const WALL_DESIGN_LENGTH = 4
const TAPE_INNER = 0.9
const TAPE_OUTER = 1.45
const STRIPE_WIDTH = 0.24
const WALL_TAPE_WIDTH = 0.34
const RIM_HEIGHT = 1.1
const BRAD_RADIUS = 0.17
const REFUSED_SIZE = 2.6
const REFUSED_STROKE = 0.5
export const STICKER_BORDER = 0.09
export const LAYER_SHADOW = 'rgba(30, 20, 30, 0.28)'

const MARBLE_DOT = 0.36
const MARBLE_RING = 0.7
const DULL_PAPER = '#6e6670'
const DULLEST_MARBLE = 0.4

export function cardboardSprites(sides: SideColours): SpriteDrawing[] {
  return [
    ...stacked({
      name: 'peg',
      width: 2 * PEG_RADIUS,
      height: 2 * PEG_RADIUS,
      trace: circle(0, 0, PEG_RADIUS),
      face: pegFace,
    }),
    ...sliced({
      name: 'wall',
      length: WALL_DESIGN_LENGTH,
      thickness: WALL_THICKNESS,
      end: WALL_END,
      trace: wallTrace,
      face: (c) => paperTop(c, wallTrace, PAPER),
    }),
    tapeRing('pegTape'),
    wallTape('wallTape'),
    refusedMark('refusedMark'),
    badge('collectorBadge', collectorBadge),
    badge('doublerBadge', doublerBadge),
    ...sides.flatMap((colour, side) => [
      ...stacked({
        name: `dropper${side}`,
        width: 3.2,
        height: 2.5,
        centreY: DROPPER_CENTRE_Y,
        trace: dropperTrace,
        face: (c) => dropperFace(c, colour),
      }),
      ...PICKUP_KINDS.flatMap((kind) =>
        sliced({
          name: `${kind}${side}`,
          length: PICKUP_LENGTH,
          thickness: PICKUP_HEIGHT,
          end: PICKUP_END,
          trace: kind === 'collector' ? tubTrace : boxTrace,
          face: (c) => (kind === 'collector' ? collectorFace : doublerFace)(c, colour),
        }),
      ),
      ...MARBLE_VALUES.flatMap((value) => marble(`marble${side}x${value}`, colour, value)),
      ...Array.from({ length: SHOT_SIZES }, (_, at) =>
        shot(`shot${side}.${at + 1}`, colour, at + 1),
      ).flat(),
    ]),
  ]
}

function pegFace(c: CanvasRenderingContext2D): void {
  paperTop(c, circle(0, 0, PEG_RADIUS), PAPER)
  sticker(c, circle(0.02, 0.03, BRAD_RADIUS), withAlpha(INK, 0.35))
  sticker(c, circle(0, 0, BRAD_RADIUS), GOLD)
  sticker(c, circle(-0.05, -0.05, BRAD_RADIUS * 0.4), mix(GOLD, CREAM, 0.6))
}

function wallTrace(c: CanvasRenderingContext2D): void {
  const half = WALL_DESIGN_LENGTH / 2
  c.beginPath()
  c.roundRect(-half, -WALL_THICKNESS / 2, 2 * half, WALL_THICKNESS, WALL_THICKNESS / 2)
}

function striped(
  c: CanvasRenderingContext2D,
  trace: Trace,
  reach: number,
  rule: CanvasFillRule = 'nonzero',
): void {
  c.save()
  trace(c)
  c.fillStyle = CREAM
  c.fill(rule)
  c.clip(rule)
  c.fillStyle = INK
  for (let at = -2 * reach; at < 2 * reach; at += 2 * STRIPE_WIDTH) {
    c.beginPath()
    c.moveTo(at, -reach)
    c.lineTo(at + STRIPE_WIDTH, -reach)
    c.lineTo(at + STRIPE_WIDTH + 2 * reach, reach)
    c.lineTo(at + 2 * reach, reach)
    c.closePath()
    c.fill()
  }
  c.restore()
}

export function tapeRing(name: string, inner = TAPE_INNER, outer = TAPE_OUTER): SpriteDrawing {
  const ring: Trace = (c) => {
    c.beginPath()
    c.arc(0, 0, outer, 0, TAU)
    c.moveTo(inner, 0)
    c.arc(0, 0, inner, TAU, 0, true)
  }
  return {
    name,
    width: 2 * (outer + SHADOW_SPREAD),
    height: 2 * (outer + SHADOW_SPREAD),
    paint(c) {
      c.save()
      c.translate(0.05, 0.08)
      ring(c)
      c.fillStyle = LAYER_SHADOW
      c.fill('evenodd')
      c.restore()
      striped(c, ring, outer, 'evenodd')
    },
  }
}

function wallTape(name: string): SpriteDrawing {
  const strip: Trace = (c) => {
    c.beginPath()
    c.rect(-TAPE_PERIOD / 2 - 0.01, -WALL_TAPE_WIDTH / 2, TAPE_PERIOD + 0.02, WALL_TAPE_WIDTH)
  }
  return {
    name,
    width: TAPE_PERIOD + 0.02,
    height: WALL_TAPE_WIDTH,
    paint: (c) => striped(c, strip, TAPE_PERIOD),
  }
}

const FUNNEL = [
  [-1.35, -1.5],
  [1.35, -1.5],
  [0.8, 0.05],
  [0.8, 0.5],
  [-0.8, 0.5],
  [-0.8, 0.05],
] as const

const HOLLOW = [
  [-0.98, -1.4],
  [0.98, -1.4],
  [0.48, 0.0],
  [-0.48, 0.0],
] as const

function dropperRim(c: CanvasRenderingContext2D): void {
  c.roundRect(-1.55, -2.0, 3.1, 0.6, 0.18)
}

function dropperTrace(c: CanvasRenderingContext2D): void {
  polygon(FUNNEL)(c)
  dropperRim(c)
}

function dropperFace(c: CanvasRenderingContext2D, colour: string): void {
  paperTop(c, polygon(FUNNEL), PAPER)
  sticker(c, polygon(HOLLOW), PAPER_SHADE)
  sticker(
    c,
    (inner) => {
      inner.beginPath()
      inner.rect(-0.8, 0.12, 1.6, 0.3)
    },
    colour,
  )
  paperTop(
    c,
    (inner) => {
      inner.beginPath()
      dropperRim(inner)
    },
    colour,
  )
}

const PICKUP_HALF = PICKUP_LENGTH / 2
const PICKUP_TOP = -PICKUP_HEIGHT / 2

function pickupRim(c: CanvasRenderingContext2D): void {
  c.roundRect(-PICKUP_HALF, PICKUP_TOP, PICKUP_LENGTH, RIM_HEIGHT, RIM_HEIGHT / 2)
}

function tubTrace(c: CanvasRenderingContext2D): void {
  const bottom = -PICKUP_TOP
  const foot = PICKUP_HALF - 0.7
  c.beginPath()
  c.moveTo(-PICKUP_HALF + 0.2, PICKUP_TOP + RIM_HEIGHT / 2)
  c.lineTo(PICKUP_HALF - 0.2, PICKUP_TOP + RIM_HEIGHT / 2)
  c.lineTo(foot, bottom - 0.45)
  c.quadraticCurveTo(foot - 0.05, bottom, foot - 0.5, bottom)
  c.lineTo(-foot + 0.5, bottom)
  c.quadraticCurveTo(-foot + 0.05, bottom, -foot, bottom - 0.45)
  c.closePath()
  pickupRim(c)
}

function boxTrace(c: CanvasRenderingContext2D): void {
  c.beginPath()
  c.roundRect(-PICKUP_HALF, PICKUP_TOP, PICKUP_LENGTH, PICKUP_HEIGHT, 0.9)
}

function rimAndMouth(c: CanvasRenderingContext2D, colour: string, rim: Trace): void {
  paperTop(c, rim, colour)
  sticker(
    c,
    (inner) => {
      inner.beginPath()
      inner.roundRect(
        -PICKUP_HALF + 0.5,
        PICKUP_TOP + 0.3,
        PICKUP_LENGTH - 1,
        RIM_HEIGHT - 0.6,
        0.25,
      )
    },
    INK,
  )
}

function collectorFace(c: CanvasRenderingContext2D, colour: string): void {
  paperTop(c, tubTrace, PAPER)
  sticker(
    c,
    (inner) => {
      inner.beginPath()
      inner.rect(-PICKUP_HALF + 0.6, PICKUP_TOP + RIM_HEIGHT + 0.25, PICKUP_LENGTH - 1.2, 0.45)
    },
    PAPER_SHADE,
  )
  rimAndMouth(c, colour, (inner) => {
    inner.beginPath()
    pickupRim(inner)
  })
}

function doublerFace(c: CanvasRenderingContext2D, colour: string): void {
  paperTop(c, boxTrace, PAPER)
  rimAndMouth(c, colour, (inner) => {
    inner.beginPath()
    inner.roundRect(-PICKUP_HALF, PICKUP_TOP, PICKUP_LENGTH, RIM_HEIGHT, [0.9, 0.9, 0.1, 0.1])
  })
  sticker(
    c,
    (inner) => {
      inner.beginPath()
      inner.rect(-PICKUP_HALF + 0.6, -PICKUP_TOP - 0.75, PICKUP_LENGTH - 1.2, 0.32)
    },
    PAPER_SHADE,
  )
}

function badge(name: string, paint: (c: CanvasRenderingContext2D) => void): SpriteDrawing {
  return { name, width: 3, height: PICKUP_HEIGHT, paint }
}

function chevron(y: number, half: number, pointing: 1 | -1): Trace {
  const depth = half * 0.6 * pointing
  const thick = 0.42
  return polygon([
    [-half, y - depth / 2],
    [0, y + depth / 2],
    [half, y - depth / 2],
    [half, y - depth / 2 + thick],
    [0, y + depth / 2 + thick],
    [-half, y - depth / 2 + thick],
  ])
}

function collectorBadge(c: CanvasRenderingContext2D): void {
  sticker(c, chevron(0.35, 0.9, 1), CARD_DARK, STICKER_BORDER)
}

function doublerBadge(c: CanvasRenderingContext2D): void {
  sticker(c, chevron(0.0, 1.0, -1), GOLD, STICKER_BORDER)
  sticker(c, chevron(0.95, 1.0, -1), GOLD, STICKER_BORDER)
}

function refusedMark(name: string): SpriteDrawing {
  const reach = REFUSED_SIZE / 2 - REFUSED_STROKE
  const cross: Trace = (c) => {
    c.beginPath()
    c.moveTo(-reach, -reach)
    c.lineTo(reach, reach)
    c.moveTo(reach, -reach)
    c.lineTo(-reach, reach)
  }
  return {
    name,
    width: REFUSED_SIZE,
    height: REFUSED_SIZE,
    paint(c) {
      c.lineCap = 'round'
      for (const [width, colour] of [
        [REFUSED_STROKE + 2 * STICKER_BORDER, CREAM],
        [REFUSED_STROKE, REFUSED_RED],
      ] as const) {
        cross(c)
        c.lineWidth = width
        c.strokeStyle = colour
        c.stroke()
      }
    },
  }
}

export function layeredDisc(c: CanvasRenderingContext2D, radius: number, fill: string): void {
  sticker(c, circle(0.03, 0.05, radius), LAYER_SHADOW)
  sticker(c, circle(0, 0, radius), fill)
}

function marble(name: string, colour: string, value: number): SpriteDrawing[] {
  return stacked({
    name,
    width: 2 * MARBLE_RADIUS,
    height: 2 * MARBLE_RADIUS,
    trace: circle(0, 0, MARBLE_RADIUS),
    layers: ['shadow', 'cardDark', 'face'],
    face(c) {
      paperTop(
        c,
        circle(0, 0, MARBLE_RADIUS),
        value === 1 ? mix(colour, DULL_PAPER, DULLEST_MARBLE) : colour,
      )
      const r = MARBLE_RADIUS
      if (value === 2) layeredDisc(c, MARBLE_DOT * r, CREAM)
      if (value === 4) {
        layeredDisc(c, MARBLE_RING * r, CREAM)
        layeredDisc(c, MARBLE_DOT * r, colour)
      }
      if (value === 8) layeredDisc(c, MARBLE_RING * r, CREAM)
    },
  })
}

function shot(name: string, colour: string, value: number): SpriteDrawing[] {
  const radius = SHOT_SMALLEST + SHOT_GROWTH * (value - 1)
  const shape = star(6, radius * 1.15, radius * 0.72)
  const size = 2 * (radius * 1.15 + SHADOW_SPREAD + STICKER_BORDER)
  return [
    { name: `${name}.shadow`, width: size, height: size, paint: (c) => paintShadow(c, shape) },
    {
      name: `${name}.face`,
      width: size,
      height: size,
      paint(c) {
        sticker(c, shape, colour, STICKER_BORDER)
        sticker(c, circle(0, 0, radius * 0.3), CREAM)
      },
    },
  ]
}
