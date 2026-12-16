import { type SpriteDrawing } from '../spriteAtlas.ts'
import { ARROW_LENGTH, BUMPER_RADIUS, TRACK_RADIUS } from '../toyBox/spinnerAndBumperSprites.ts'
import { mix, PAD, polygon } from '../toyBox/sprites.ts'
import {
  BARRIER,
  circle,
  halo,
  HOT,
  INSET,
  lit,
  NEON_LAYERS,
  type NeonLayer,
  NEUTRAL,
  TAPE_DASH,
  tube,
  withAlpha,
} from './sprites.ts'

const HUB_RADIUS = 0.42
const BUMPER_INNER = 0.6
const BUMPER_HEART = 0.2
const BUMPER_TAPE = 0.86
const TRACK_GLOW = 0.5

export function neonSpinnerAndBumperSprites(): SpriteDrawing[] {
  return NEON_LAYERS.flatMap((layer) => [
    bumper(`bumper.${layer}`, layer, false),
    bumper(`bumper.barrier.${layer}`, layer, true),
  ]).concat(hub('spinnerHub'), trackDot('spinnerTrack'), arrowHead('spinnerArrow'))
}

function bumper(name: string, layer: NeonLayer, barrier: boolean): SpriteDrawing {
  const size = 2 * (BUMPER_RADIUS + PAD)
  return {
    name,
    width: size,
    height: size,
    paint(c) {
      lit(c, layer, circle(c, BUMPER_RADIUS - INSET), NEUTRAL, 0.12)
      if (barrier) {
        c.setLineDash(TAPE_DASH)
        if (layer === 'shadow') halo(c, circle(c, BUMPER_TAPE), BARRIER)
        else tube(c, circle(c, BUMPER_TAPE), BARRIER, 0)
        c.setLineDash([])
      }
      lit(c, layer, circle(c, BUMPER_INNER), mix(NEUTRAL, HOT, 0.3), 0.22)
      if (layer === 'shadow') return
      circle(c, BUMPER_HEART)()
      c.fillStyle = HOT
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
      const ring = circle(c, HUB_RADIUS - INSET - 0.06)
      halo(c, ring, NEUTRAL)
      tube(c, ring, mix(NEUTRAL, HOT, 0.3), 0.35)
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
      const glow = c.createRadialGradient(0, 0, 0, 0, 0, TRACK_RADIUS)
      glow.addColorStop(0, withAlpha(NEUTRAL, TRACK_GLOW))
      glow.addColorStop(1, withAlpha(NEUTRAL, 0))
      c.fillStyle = glow
      circle(c, TRACK_RADIUS)()
      c.fill()
    },
  }
}

function arrowHead(name: string): SpriteDrawing {
  return {
    name,
    width: ARROW_LENGTH + 2 * PAD,
    height: ARROW_LENGTH + 2 * PAD,
    paint(c) {
      const half = ARROW_LENGTH / 2 - INSET
      const head = () =>
        polygon(c, [
          [half, 0],
          [-half, -half],
          [-half * 0.4, 0],
          [-half, half],
        ])
      halo(c, head, NEUTRAL)
      tube(c, head, mix(NEUTRAL, HOT, 0.2), 0.35)
    },
  }
}
