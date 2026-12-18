import { type PlacedPart, type Shape } from '../engine/index.ts'

const HALF_LENGTH_PER_SIZE = 0.5
const SHORTEST_HALF_LENGTH = 4

export function pickupRegion(part: PlacedPart): Shape {
  return {
    type: 'box',
    halfLength: Math.max(part.size * HALF_LENGTH_PER_SIZE, SHORTEST_HALF_LENGTH),
    halfThickness: 2,
  }
}
