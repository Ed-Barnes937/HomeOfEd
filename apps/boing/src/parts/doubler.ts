import { ARENA, definePartKind } from '../engine/index.ts'
import { pickupRegion } from './pickupRegion.ts'

export const doubler = definePartKind({
  name: 'doubler',
  layer: 'marble',
  maxSize: ARENA.width,
  shape: () => null,
  region: pickupRegion,
  initialState: () => ({}),
  onMarbleInside(part, _state, marble, world) {
    world.sendBack(marble, part)
  },
})
