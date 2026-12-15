import { definePartKind } from '../engine/index.ts'

const HALF_LENGTH_PER_SIZE = 0.5
const SHORTEST_HALF_LENGTH = 4

export const collector = definePartKind({
  name: 'collector',
  layer: 'marble',
  shape: () => null,
  region: (part) => ({
    type: 'box',
    halfLength: Math.max(part.size * HALF_LENGTH_PER_SIZE, SHORTEST_HALF_LENGTH),
    halfThickness: 2,
  }),
  initialState: () => ({}),
  onMarbleInside(part, _state, marble, world) {
    world.collect(marble, part)
  },
})
