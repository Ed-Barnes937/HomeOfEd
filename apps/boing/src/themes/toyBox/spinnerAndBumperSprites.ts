import { type SpriteDrawing } from '../spriteAtlas.ts'
import {
  fillCircle,
  INK,
  LAYERS,
  type Layer,
  NEUTRAL,
  outline,
  OUTLINE,
  PAD,
  raised,
  SHINE,
  stripes,
  TAU,
  type Tones,
} from './sprites.ts'

export const BUMPER_RADIUS = 1.2
export const TRACK_RADIUS = 0.17
export const ARROW_LENGTH = 0.9
const HUB_RADIUS = 0.42
const TRACK = '#a09994'

export function spinnerAndBumperSprites(): SpriteDrawing[] {
  return LAYERS.flatMap((layer) => [
    bumper(`bumper.${layer}`, layer, NEUTRAL, false),
    bumper(`bumper.barrier.${layer}`, layer, NEUTRAL, true),
  ]).concat(hub('spinnerHub'), trackDot('spinnerTrack'), arrowHead('spinnerArrow'))
}

function bumper(name: string, layer: Layer, tones: Tones, barrier: boolean): SpriteDrawing {
  const size = 2 * (BUMPER_RADIUS + PAD)
  const inner = BUMPER_RADIUS - OUTLINE / 2
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      const trace = () => {
        c.beginPath()
        c.arc(0, 0, inner, 0, TAU)
      }
      if (layer !== 'face') {
        raised(c, trace, layer, tones)
        return
      }
      fillCircle(c, 0, 0, inner, tones.face)
      c.beginPath()
      c.arc(0, 0, 0.84, 0, TAU)
      c.lineWidth = 0.26
      c.strokeStyle = tones.shade
      c.stroke()
      if (barrier) stripes(c, trace, BUMPER_RADIUS)
      trace()
      outline(c)
      fillCircle(c, 0.05, 0.1, 0.6, tones.base)
      fillCircle(c, 0, 0, 0.6, tones.face)
      c.beginPath()
      c.arc(0, 0, 0.6, 0, TAU)
      c.lineWidth = OUTLINE * 0.75
      c.strokeStyle = INK
      c.stroke()
      fillCircle(c, 0, 0, 0.2, tones.shade)
      c.beginPath()
      c.ellipse(-0.26, -0.3, 0.2, 0.11, -0.7, 0, TAU)
      c.fillStyle = SHINE
      c.fill()
      c.beginPath()
      c.ellipse(-0.6, -0.68, 0.26, 0.12, -0.75, 0, TAU)
      c.fill()
    },
  }
}

function hub(name: string): SpriteDrawing {
  const size = 2 * (HUB_RADIUS + PAD)
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      const inner = HUB_RADIUS - OUTLINE / 2
      fillCircle(c, 0, 0, inner, NEUTRAL.shade)
      c.beginPath()
      c.arc(0, 0, inner, 0, TAU)
      outline(c)
      c.beginPath()
      c.moveTo(-0.17, -0.17)
      c.lineTo(0.17, 0.17)
      c.moveTo(0.17, -0.17)
      c.lineTo(-0.17, 0.17)
      c.lineCap = 'round'
      c.lineWidth = 0.1
      c.strokeStyle = INK
      c.stroke()
    },
  }
}

function trackDot(name: string): SpriteDrawing {
  const size = 2 * (TRACK_RADIUS + PAD)
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      fillCircle(c, 0, 0, TRACK_RADIUS, TRACK)
    },
  }
}

function arrowHead(name: string): SpriteDrawing {
  return {
    name,
    width: ARROW_LENGTH + 2 * PAD,
    height: ARROW_LENGTH + 2 * PAD,
    paint(c) {
      const half = ARROW_LENGTH / 2
      c.beginPath()
      c.moveTo(half, 0)
      c.lineTo(-half, -half)
      c.lineTo(-half * 0.45, 0)
      c.lineTo(-half, half)
      c.closePath()
      c.fillStyle = TRACK
      c.fill()
    },
  }
}
