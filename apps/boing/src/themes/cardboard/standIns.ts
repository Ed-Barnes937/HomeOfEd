import { type SpriteDrawing } from '../spriteAtlas.ts'
import { type SideColours } from '../theme.ts'
import { type DrawPart, type Put } from './drawers.ts'
import { circle, paperTop, stacked } from './paper.ts'

const STAND_IN_RADIUS = 1

export function standInSprites(sides: SideColours): SpriteDrawing[] {
  return sides.flatMap((colour, side) =>
    stacked({
      name: `standIn${side}`,
      width: 2 * STAND_IN_RADIUS,
      height: 2 * STAND_IN_RADIUS,
      trace: circle(0, 0, STAND_IN_RADIUS),
      face: (c) => paperTop(c, circle(0, 0, STAND_IN_RADIUS), colour),
    }),
  )
}

export function standInParts(put: Put): Record<string, DrawPart> {
  const standIn: DrawPart = (part, layer, x, y) => put(`standIn${part.side}.${layer}`, x, y)
  return { cannon: standIn, block: standIn, core: standIn, spinner: standIn, bumper: standIn }
}
