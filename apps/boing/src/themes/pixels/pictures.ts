import { ARENA, type PartView, type Snapshot } from '../../engine/index.ts'
import { bakeAtlas, type BakedAtlas, type SpriteDrawing } from '../spriteAtlas.ts'
import { type PaintPicture } from '../theme.ts'
import { paintBackdrop, PIXELS_PER_STEP, TURNS } from './sprites.ts'

export type Put = (name: string, x: number, y: number, angle?: number, width?: number) => void

export type DrawPart = (part: PartView, snapshot: Snapshot) => void

const TURN = (2 * Math.PI) / TURNS

function snapped(at: number): number {
  return Math.round(at * PIXELS_PER_STEP) / PIXELS_PER_STEP
}

function putOnCanvas(
  context: CanvasRenderingContext2D,
  atlas: BakedAtlas,
  byName: ReadonlyMap<string, SpriteDrawing>,
): Put {
  return (name, x, y, angle = 0, width) => {
    const drawing = byName.get(name)
    const rect = atlas.rects.get(name)
    if (!drawing || !rect) throw new Error(`pixels has no sprite called "${name}"`)
    const drawnWidth = width ?? drawing.width
    context.save()
    context.translate(
      snapped(x - drawnWidth / 2) + drawnWidth / 2,
      snapped(y - drawing.height / 2) + drawing.height / 2,
    )
    context.rotate(Math.round(angle / TURN) * TURN)
    context.drawImage(
      atlas.image,
      rect.x,
      rect.y,
      rect.width,
      rect.height,
      -drawnWidth / 2,
      -drawing.height / 2,
      drawnWidth,
      drawing.height,
    )
    context.restore()
  }
}

export function picturePainter(
  drawings: readonly SpriteDrawing[],
  drawersFor: (put: Put) => Record<string, DrawPart>,
  isBroken: (part: PartView) => boolean,
): PaintPicture {
  let baked: { atlas: BakedAtlas; backdrop: HTMLCanvasElement } | null = null
  const byName = new Map(drawings.map((drawing) => [drawing.name, drawing]))

  return (snapshot) => {
    baked ??= { atlas: bakeAtlas(drawings, PIXELS_PER_STEP), backdrop: paintBackdrop() }
    const { atlas, backdrop } = baked
    const canvas = document.createElement('canvas')
    canvas.width = ARENA.width * PIXELS_PER_STEP
    canvas.height = ARENA.height * PIXELS_PER_STEP
    const context = canvas.getContext('2d')
    if (!context) throw new Error('could not paint a picture: no 2D canvas')
    context.imageSmoothingEnabled = false
    context.drawImage(backdrop, 0, 0)
    context.scale(PIXELS_PER_STEP, PIXELS_PER_STEP)
    const drawers = drawersFor(putOnCanvas(context, atlas, byName))
    for (const part of snapshot.parts) {
      const draw = drawers[part.kind]
      if (!draw) throw new Error(`pixels cannot draw a "${part.kind}"`)
      if (isBroken(part)) continue
      draw(part, snapshot)
    }
    return canvas.toDataURL()
  }
}
