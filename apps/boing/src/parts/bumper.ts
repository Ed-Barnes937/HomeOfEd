import { definePartKind } from '../engine/index.ts'

const RADIUS = 1.2
const MARBLE_RADIUS = 0.6
const TOUCH_RANGE = 0.2
const BOING_SPEED = 60

export const bumper = definePartKind({
  name: 'bumper',
  layer: 'marble',
  settings: { stopsShots: false },
  shape: () => ({ type: 'circle', radius: RADIUS }),
  region: () => ({ type: 'circle', radius: RADIUS + MARBLE_RADIUS + TOUCH_RANGE }),
  initialState: () => ({}),
  onMarbleInside(part, _state, marble, world) {
    world.push(marble, part, BOING_SPEED)
    world.boing(part, marble)
  },
})
