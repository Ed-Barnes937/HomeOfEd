import { type SpriteDrawing } from '../spriteAtlas.ts'
import { type DrawPart, type Put } from './battle.ts'
import { NEUTRAL, outline, OUTLINE } from './sprites.ts'

const WIDTH = 8
const HEIGHT = 4

export const collectorStandInSprite: SpriteDrawing = {
  name: 'collectorStandIn',
  width: WIDTH,
  height: HEIGHT,
  paint(c) {
    const inset = OUTLINE / 2
    c.beginPath()
    c.roundRect(-WIDTH / 2 + inset, -HEIGHT / 2 + inset, WIDTH - OUTLINE, HEIGHT - OUTLINE, 0.6)
    c.fillStyle = NEUTRAL.shade
    c.fill()
    outline(c)
  },
}

export function collectorStandIn(put: Put): DrawPart {
  return (_part, layer, x, y) => {
    if (layer === 'face') put('collectorStandIn', x, y)
  }
}
