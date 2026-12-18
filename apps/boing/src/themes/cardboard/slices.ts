import { type SpriteDrawing } from '../spriteAtlas.ts'
import { LAYERS, type PaintFace, paintLayer, SHADOW_SPREAD, type Trace } from './paper.ts'

export const SLICE_PAD = SHADOW_SPREAD + 0.04
export const MIDDLE_WIDTH = 0.25
export const MIDDLE_OVERLAP = 0.05

export interface SlicedShape {
  readonly name: string
  readonly length: number
  readonly thickness: number
  readonly end: number
  readonly trace: Trace
  readonly face: PaintFace
}

export function isStretched(name: string): boolean {
  return name.includes('Middle.')
}

export function sliced(shape: SlicedShape): SpriteDrawing[] {
  const height = shape.thickness + 2 * SLICE_PAD
  const endWidth = shape.end + SLICE_PAD
  const endCentre = shape.length / 2 + (SLICE_PAD - shape.end) / 2
  const windows = [
    { slice: 'Left', width: endWidth, centre: -endCentre },
    { slice: 'Middle', width: MIDDLE_WIDTH, centre: 0 },
    { slice: 'Right', width: endWidth, centre: endCentre },
  ]
  return LAYERS.flatMap((layer) =>
    windows.map(({ slice, width, centre }) => ({
      name: `${shape.name}${slice}.${layer}`,
      width,
      height,
      paint(c: CanvasRenderingContext2D) {
        c.translate(-centre, 0)
        paintLayer(c, layer, shape.trace, shape.face)
      },
    })),
  )
}

export function putSliced(
  put: (name: string, x: number, y: number, angle: number, width?: number) => void,
  name: string,
  layer: string,
  x: number,
  y: number,
  angle: number,
  length: number,
  end: number,
): void {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const middle = length - 2 * end + 2 * MIDDLE_OVERLAP
  if (middle > 0) put(`${name}Middle.${layer}`, x, y, angle, middle)
  const toEnd = length / 2 - (end - SLICE_PAD) / 2
  put(`${name}Left.${layer}`, x - cos * toEnd, y - sin * toEnd, angle)
  put(`${name}Right.${layer}`, x + cos * toEnd, y + sin * toEnd, angle)
}
