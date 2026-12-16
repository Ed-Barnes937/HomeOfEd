import { ARENA } from '../../engine/index.ts'
import { bakeAtlas, type BakedAtlas, type SpriteDrawing } from '../spriteAtlas.ts'
import { type PaintPicture } from '../theme.ts'
import { type DrawPart, isBroken, type Put } from '../toyBox/battle.ts'
import { type IconPass, putOnCanvas } from '../toyBox/trayIcons.ts'
import { paintNeonBackdrop } from './sprites.ts'

const PICTURE_PX_PER_STEP = 4
const ATLAS_PX_PER_STEP = 16

export function neonPicturePainter(
  drawings: readonly SpriteDrawing[],
  drawersFor: (put: Put) => Record<string, DrawPart>,
  passes: readonly IconPass[],
): PaintPicture {
  let baked: { atlas: BakedAtlas; backdrop: HTMLCanvasElement } | null = null
  const byName = new Map(drawings.map((drawing) => [drawing.name, drawing]))

  return (snapshot) => {
    baked ??= {
      atlas: bakeAtlas(drawings, ATLAS_PX_PER_STEP),
      backdrop: paintNeonBackdrop(PICTURE_PX_PER_STEP),
    }
    const { atlas, backdrop } = baked
    const canvas = document.createElement('canvas')
    canvas.width = ARENA.width * PICTURE_PX_PER_STEP
    canvas.height = ARENA.height * PICTURE_PX_PER_STEP
    const context = canvas.getContext('2d')
    if (!context) throw new Error('could not paint a picture: no 2D canvas')
    context.drawImage(backdrop, 0, 0)
    context.scale(PICTURE_PX_PER_STEP, PICTURE_PX_PER_STEP)
    context.globalCompositeOperation = 'lighter'
    const drawers = drawersFor(putOnCanvas(context, atlas, byName))
    for (const { layer, shift } of passes) {
      for (const part of snapshot.parts) {
        const draw = drawers[part.kind]
        if (!draw) throw new Error(`neon cannot draw a "${part.kind}"`)
        if (isBroken(part)) continue
        draw(part, layer, part.x + shift.x, part.y + shift.y, snapshot)
      }
    }
    return canvas.toDataURL()
  }
}
