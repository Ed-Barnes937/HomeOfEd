import { ARENA, type PartView } from '../../engine/index.ts'
import { type SpriteFrame, SpriteBatch } from '../renderer.ts'
import { bakeAtlas } from '../spriteAtlas.ts'
import { type Theme } from '../theme.ts'
import {
  DROPPER_CENTRE_Y,
  type Layer,
  PAD,
  paintBackdrop,
  toyBoxSprites,
  WALL_END,
  WALL_MIDDLE_OVERLAP,
} from './sprites.ts'

const PX_PER_STEP = 40
const BACKDROP_PX_PER_STEP = 10
const SHORTEST_WALL = 1

const SHIFT: Record<Layer, { readonly x: number; readonly y: number }> = {
  shadow: { x: 0.14, y: 0.3 },
  base: { x: 0, y: 0.16 },
  face: { x: 0, y: 0 },
}

interface Sprite {
  readonly frame: SpriteFrame
  readonly width: number
  readonly height: number
}

export const toyBox: Theme = {
  name: 'toy box',
  bake(renderer, sides) {
    const drawings = toyBoxSprites(sides)
    const atlas = bakeAtlas(drawings, PX_PER_STEP)
    const sheet = renderer.loadSheet(atlas.image, true)
    const backdropImage = paintBackdrop(BACKDROP_PX_PER_STEP)
    const backdrop = renderer.loadSheet(backdropImage, true)

    const sprites = new Map<string, Sprite>()
    for (const drawing of drawings) {
      const rect = atlas.rects.get(drawing.name)!
      const stretched = drawing.name.startsWith('wallMiddle.')
      sprites.set(drawing.name, {
        frame: stretched
          ? sheet.frame(rect.x + rect.width / 2 - 0.5, rect.y, 1, rect.height)
          : sheet.frame(rect.x, rect.y, rect.width, rect.height),
        width: drawing.width,
        height: drawing.height,
      })
    }

    const backdropBatch = new SpriteBatch(1)
    backdropBatch.add(
      backdrop.frame(0, 0, backdropImage.width, backdropImage.height),
      ARENA.width / 2,
      ARENA.height / 2,
      ARENA.width,
      ARENA.height,
    )
    const batch = new SpriteBatch(4096)

    const put = (name: string, x: number, y: number, angle = 0, width?: number) => {
      const sprite = sprites.get(name)
      if (!sprite) throw new Error(`toy box has no sprite called "${name}"`)
      batch.add(sprite.frame, x, y, width ?? sprite.width, sprite.height, angle)
    }

    const parts: Record<string, (part: PartView, layer: Layer, x: number, y: number) => void> = {
      peg: (_part, layer, x, y) => put(`peg.${layer}`, x, y),
      dropper: (_part, layer, x, y) => put(`dropper.${layer}`, x, y + DROPPER_CENTRE_Y),
      wall: (part, layer, x, y) => {
        const length = Math.max(part.size, SHORTEST_WALL)
        const cos = Math.cos(part.angle)
        const sin = Math.sin(part.angle)
        const middle = length - 2 * WALL_END + 2 * WALL_MIDDLE_OVERLAP
        if (middle > 0) put(`wallMiddle.${layer}`, x, y, part.angle, middle)
        const toEnd = length / 2 - (WALL_END - PAD) / 2
        put(`wallEnd.${layer}`, x - cos * toEnd, y - sin * toEnd, part.angle)
        put(`wallEnd.${layer}`, x + cos * toEnd, y + sin * toEnd, part.angle + Math.PI)
      },
    }

    return {
      draw(renderer, snapshot) {
        renderer.draw(backdrop, backdropBatch)
        batch.clear()
        const drawParts = (layer: Layer) => {
          const shift = SHIFT[layer]
          for (const part of snapshot.parts) {
            const drawPart = parts[part.kind]
            if (!drawPart) throw new Error(`toy box cannot draw a "${part.kind}"`)
            drawPart(part, layer, part.x + shift.x, part.y + shift.y)
          }
        }
        const drawMarbles = (layer: Layer) => {
          const shift = SHIFT[layer]
          for (const marble of snapshot.marbles) {
            put(`marble${marble.side}.${layer}`, marble.x + shift.x, marble.y + shift.y)
          }
        }
        drawParts('shadow')
        drawMarbles('shadow')
        drawParts('base')
        drawParts('face')
        drawMarbles('base')
        drawMarbles('face')
        renderer.draw(sheet, batch)
      },
      release(renderer) {
        renderer.unloadSheet(sheet)
        renderer.unloadSheet(backdrop)
      },
    }
  },
}
