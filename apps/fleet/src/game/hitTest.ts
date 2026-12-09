import type { Cut, PlanetId } from './game.ts'
import type { Tap } from './pickController.ts'

export interface Disc {
  planet: PlanetId
  x: number
  y: number
  radius: number
}

export interface Point {
  x: number
  y: number
}

export const SELECTED_SCALE = 1.35
const REACH_SCALE = 1.25
const REACH_PX = 16
const TURN = Math.PI * 2

export function hitTest(
  discs: readonly Disc[],
  point: Point,
  selected: PlanetId | null,
  cut: Cut,
): Tap {
  let nearest: Disc | null = null
  let nearestDistance = Infinity
  for (const disc of discs) {
    const radius = disc.planet === selected ? disc.radius * SELECTED_SCALE : disc.radius
    const distance = Math.hypot(point.x - disc.x, point.y - disc.y)
    const reach = Math.max(radius * REACH_SCALE, radius + REACH_PX)
    if (distance < reach && distance < nearestDistance) {
      nearest = disc
      nearestDistance = distance
    }
  }
  if (!nearest) return { kind: 'space' }
  if (nearest.planet !== selected) return { kind: 'planet', planet: nearest.planet }
  return { kind: 'planet', planet: nearest.planet, slice: sliceAt(nearest, point, cut) }
}

function sliceAt(centre: Point, point: Point, cut: Cut): number {
  const fromTop = Math.atan2(point.y - centre.y, point.x - centre.x) + Math.PI / 2
  const clockwise = ((fromTop % TURN) + TURN) % TURN
  return Math.min(cut - 1, Math.floor(clockwise / (TURN / cut)))
}
