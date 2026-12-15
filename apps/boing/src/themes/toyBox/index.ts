import { ARENA } from '../../engine/index.ts'
import { type SpriteFrame, SpriteBatch } from '../renderer.ts'
import { bakeAtlas } from '../spriteAtlas.ts'
import { type Theme } from '../theme.ts'
import { battleParts, type DrawPart, drawShot, isBroken, type Put } from './battle.ts'
import { battleSprites } from './battleSprites.ts'
import { collectorStandIn, collectorStandInSprite } from './collectorStandIn.ts'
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

const RAISE_STEPS = 3

interface Shift {
  readonly x: number
  readonly y: number
}

interface Pass {
  readonly layer: Layer
  readonly shift: Shift
}

function passes(raise: number, shadow: Shift): Record<'shadow' | 'raise' | 'face', Pass[]> {
  const steps = Array.from({ length: RAISE_STEPS }, (_, step) => ({
    x: 0,
    y: (raise * (RAISE_STEPS - step)) / RAISE_STEPS,
  }))
  return {
    shadow: [{ layer: 'shadow', shift: shadow }],
    raise: [
      ...steps.map((shift) => ({ layer: 'edge' as const, shift })),
      ...steps.map((shift) => ({ layer: 'side' as const, shift })),
    ],
    face: [{ layer: 'face', shift: { x: 0, y: 0 } }],
  }
}

const PART = passes(0.34, { x: 0.18, y: 0.5 })
const MARBLE = passes(0.2, { x: 0.14, y: 0.34 })
const SHOT = passes(0.16, { x: 0.3, y: 0.7 })

interface Sprite {
  readonly frame: SpriteFrame
  readonly width: number
  readonly height: number
}

export const toyBox: Theme = {
  name: 'toy box',
  bake(renderer, sides) {
    const drawings = [...toyBoxSprites(sides), ...battleSprites(sides), collectorStandInSprite]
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

    const put: Put = (name, x, y, angle = 0, width) => {
      const sprite = sprites.get(name)
      if (!sprite) throw new Error(`toy box has no sprite called "${name}"`)
      batch.add(sprite.frame, x, y, width ?? sprite.width, sprite.height, angle)
    }

    const parts: Record<string, DrawPart> = {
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
      ...battleParts(put),
      collector: collectorStandIn(put),
    }

    return {
      draw(renderer, snapshot) {
        renderer.draw(backdrop, backdropBatch)
        batch.clear()
        const drawParts = (pass: Pass) => {
          for (const part of snapshot.parts) {
            const drawPart = parts[part.kind]
            if (!drawPart) throw new Error(`toy box cannot draw a "${part.kind}"`)
            if (isBroken(part)) continue
            drawPart(part, pass.layer, part.x + pass.shift.x, part.y + pass.shift.y, snapshot)
          }
        }
        const drawMarbles = (pass: Pass) => {
          for (const marble of snapshot.marbles) {
            put(
              `marble${marble.side}.${pass.layer}`,
              marble.x + pass.shift.x,
              marble.y + pass.shift.y,
            )
          }
        }
        const drawShots = (pass: Pass) => {
          for (const shot of snapshot.shots) {
            drawShot(put, shot, pass.layer, shot.x + pass.shift.x, shot.y + pass.shift.y)
          }
        }
        PART.shadow.forEach(drawParts)
        MARBLE.shadow.forEach(drawMarbles)
        SHOT.shadow.forEach(drawShots)
        PART.raise.forEach(drawParts)
        PART.face.forEach(drawParts)
        MARBLE.raise.forEach(drawMarbles)
        MARBLE.face.forEach(drawMarbles)
        SHOT.raise.forEach(drawShots)
        SHOT.face.forEach(drawShots)
        renderer.draw(sheet, batch)
      },
      release(renderer) {
        renderer.unloadSheet(sheet)
        renderer.unloadSheet(backdrop)
      },
    }
  },
}
