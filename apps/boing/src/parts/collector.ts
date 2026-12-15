import { definePartKind } from '../engine/index.ts'
import { pickupRegion } from './pickupRegion.ts'

export const collector = definePartKind({
  name: 'collector',
  layer: 'marble',
  sizes: { smallest: 8, largest: 32, step: 6 },
  shape: () => null,
  region: pickupRegion,
  initialState: () => ({}),
  onMarbleInside(part, _state, marble, world) {
    world.collect(marble, part)
  },
})
