import { type Point } from '../../engine/index.ts'
import { along, type FlightTiming, type InFlight } from '../flight.ts'
import { type SpriteDrawing } from '../spriteAtlas.ts'
import { type SideColours } from '../theme.ts'
import { circle, paintShadow, SHADOW_SPREAD, sticker } from './paper.ts'
import { STICKER_BORDER } from './sprites.ts'

export const HOP: FlightTiming = { steps: 28, lagSteps: 10, bow: 0.3 }
const CONFETTI_SPACING = 1.6
const CONFETTI_RADIUS = 0.3

export function confettiSprites(sides: SideColours): SpriteDrawing[] {
  const size = 2 * (CONFETTI_RADIUS + STICKER_BORDER + SHADOW_SPREAD)
  const dot = circle(0, 0, CONFETTI_RADIUS)
  return sides.flatMap((colour, side) => [
    {
      name: `confetti${side}.shadow`,
      width: size,
      height: size,
      paint: (c) => paintShadow(c, dot),
    },
    {
      name: `confetti${side}.face`,
      width: size,
      height: size,
      paint: (c) => sticker(c, dot, colour, STICKER_BORDER),
    },
  ])
}

export function confettiOf({ flight, tail, head }: InFlight): Point[] {
  const reach = Math.hypot(flight.to.x - flight.from.x, flight.to.y - flight.from.y)
  const dots = Math.max(1, Math.floor(reach / CONFETTI_SPACING))
  const laid: Point[] = []
  for (let dot = 1; dot < dots; dot++) {
    const t = dot / dots
    if (t >= tail && t < head) laid.push(along(flight, t))
  }
  return laid
}
