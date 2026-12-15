import { type SpriteDrawing } from '../spriteAtlas.ts'
import { type DrawPart, type Put } from './battle.ts'
import { NEUTRAL, outline, TAU } from './sprites.ts'

const SPINNER_THICKNESS = 0.6
const SPINNER_SHORTEST = 2
const BUMPER_RADIUS = 1.2

export function standInSprites(): SpriteDrawing[] {
  return [
    {
      name: 'standInSpinnerMiddle.face',
      width: 1,
      height: SPINNER_THICKNESS,
      paint(c) {
        c.fillStyle = NEUTRAL.shade
        c.fillRect(-1, -SPINNER_THICKNESS / 2, 2, SPINNER_THICKNESS)
      },
    },
    {
      name: 'standInBumper.face',
      width: 2 * BUMPER_RADIUS,
      height: 2 * BUMPER_RADIUS,
      paint(c) {
        c.beginPath()
        c.arc(0, 0, BUMPER_RADIUS * 0.9, 0, TAU)
        c.fillStyle = NEUTRAL.shade
        c.fill()
        outline(c)
      },
    },
  ]
}

export function standInParts(put: Put): Record<string, DrawPart> {
  return {
    spinner: (part, layer, x, y) => {
      if (layer !== 'face') return
      const length = Math.max(part.size, SPINNER_SHORTEST)
      put('standInSpinnerMiddle.face', x, y, part.angle + (part.turned ?? 0), length)
    },
    bumper: (_part, layer, x, y) => {
      if (layer === 'face') put('standInBumper.face', x, y)
    },
  }
}
