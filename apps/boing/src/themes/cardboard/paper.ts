import { type SpriteDrawing } from '../spriteAtlas.ts'

export const LAYERS = ['shadow', 'cardDark', 'cardLight', 'face'] as const
export type Layer = (typeof LAYERS)[number]

export const TABLE = '#38323d'
export const UNDER_TABLE = '#2f2a34'
export const INK = '#38323d'
export const CARD_LIGHT = '#b89265'
export const CARD_DARK = '#8c6a43'
export const PAPER = '#efe6d2'
export const PAPER_SHADE = '#c9bfa8'
export const PAPER_LIGHT = '#fbf6ea'
export const CREAM = '#fffaf0'
export const GOLD = '#e9b23c'
export const REFUSED_RED = '#e0483e'
export const SHADOW_SPREAD = 0.22
export const TAU = 2 * Math.PI

const SHADOW_INK = 'rgba(12, 8, 16, 0.2)'
const CUT_EDGE = 'rgba(56, 50, 61, 0.35)'
const CUT_EDGE_WIDTH = 0.05
const HIGHLIGHT = 'rgba(255, 255, 255, 0.45)'
const HIGHLIGHT_WIDTH = 0.08

export type Trace = (c: CanvasRenderingContext2D) => void
export type PaintFace = (c: CanvasRenderingContext2D) => void

export interface Stacked {
  readonly name: string
  readonly width: number
  readonly height: number
  readonly centreY?: number
  readonly trace: Trace
  readonly face: PaintFace
  readonly cut?: Trace
  readonly layers?: readonly Layer[]
}

const CARD_FILL: Readonly<Record<Exclude<Layer, 'shadow' | 'face'>, string>> = {
  cardDark: CARD_DARK,
  cardLight: CARD_LIGHT,
}

export function paintLayer(
  c: CanvasRenderingContext2D,
  layer: Layer,
  trace: Trace,
  face: PaintFace,
) {
  if (layer === 'shadow') {
    paintShadow(c, trace)
    return
  }
  if (layer === 'face') {
    face(c)
    return
  }
  trace(c)
  c.fillStyle = CARD_FILL[layer]
  c.fill()
}

export function stacked(drawing: Stacked): SpriteDrawing[] {
  const pad = 2 * SHADOW_SPREAD
  return (drawing.layers ?? LAYERS).map((layer) => ({
    name: `${drawing.name}.${layer}`,
    width: drawing.width + pad,
    height: drawing.height + pad,
    paint(c) {
      c.translate(0, -(drawing.centreY ?? 0))
      paintLayer(c, layer, drawing.trace, drawing.face)
      if (drawing.cut) cutAway(c, drawing.cut)
    },
  }))
}

function cutAway(c: CanvasRenderingContext2D, cut: Trace): void {
  c.globalCompositeOperation = 'destination-out'
  cut(c)
  c.fill()
  c.globalCompositeOperation = 'source-over'
}

export function paintShadow(c: CanvasRenderingContext2D, trace: Trace): void {
  c.fillStyle = SHADOW_INK
  c.strokeStyle = SHADOW_INK
  c.lineJoin = 'round'
  for (const spread of [SHADOW_SPREAD, SHADOW_SPREAD * 0.55, SHADOW_SPREAD * 0.15]) {
    trace(c)
    c.lineWidth = 2 * spread
    c.fill()
    c.stroke()
  }
}

export function paperTop(c: CanvasRenderingContext2D, trace: Trace, fill: string): void {
  trace(c)
  c.fillStyle = fill
  c.fill()
  c.save()
  trace(c)
  c.clip()
  c.translate(HIGHLIGHT_WIDTH, HIGHLIGHT_WIDTH * 1.4)
  trace(c)
  c.lineWidth = HIGHLIGHT_WIDTH * 2
  c.strokeStyle = HIGHLIGHT
  c.stroke()
  c.restore()
  trace(c)
  c.lineWidth = CUT_EDGE_WIDTH
  c.strokeStyle = CUT_EDGE
  c.stroke()
}

export function sticker(c: CanvasRenderingContext2D, trace: Trace, fill: string, border = 0): void {
  if (border > 0) {
    trace(c)
    c.lineJoin = 'round'
    c.lineWidth = 2 * border
    c.strokeStyle = CREAM
    c.stroke()
    c.fillStyle = CREAM
    c.fill()
  }
  trace(c)
  c.fillStyle = fill
  c.fill()
}

export function circle(x: number, y: number, radius: number): Trace {
  return (c) => {
    c.beginPath()
    c.arc(x, y, radius, 0, TAU)
  }
}

export function polygon(points: readonly (readonly [number, number])[]): Trace {
  return (c) => {
    c.beginPath()
    points.forEach(([x, y], at) => (at === 0 ? c.moveTo(x, y) : c.lineTo(x, y)))
    c.closePath()
  }
}

export function star(points: number, outer: number, inner: number): Trace {
  return polygon(
    Array.from({ length: points * 2 }, (_, at) => {
      const reach = at % 2 === 0 ? outer : inner
      const angle = (at * Math.PI) / points - Math.PI / 2
      return [Math.cos(angle) * reach, Math.sin(angle) * reach] as const
    }),
  )
}

function channels(hex: string): number[] {
  const value = Number.parseInt(hex.slice(1), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

export function mix(from: string, to: string, amount: number): string {
  const one = channels(from)
  const other = channels(to)
  return `#${one
    .map((channel, at) => Math.round(channel + (other[at]! - channel) * amount))
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('')}`
}

export function withAlpha(hex: string, alpha: number): string {
  const [r, g, b] = channels(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}
