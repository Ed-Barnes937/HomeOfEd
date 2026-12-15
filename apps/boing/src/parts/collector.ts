import { definePartKind } from '../engine/index.ts'
import { pickupRegion } from './pickupRegion.ts'

export const collector = definePartKind({
  name: 'collector',
  layer: 'marble',
  shape: () => null,
  region: pickupRegion,
  initialState: () => ({}),
  onMarbleInside(part, _state, marble, world) {
    world.collect(marble, part)
  },
})
