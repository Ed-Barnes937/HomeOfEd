import { definePartKind } from '../engine/index.ts'

const SHORTEST = 1

export const wall = definePartKind({
  name: 'wall',
  layer: 'marble',
  startSize: 16,
  sizes: { smallest: 4, largest: 72, step: 4 },
  turns: true,
  shape: (part) => ({
    type: 'box',
    halfLength: Math.max(part.size, SHORTEST) / 2,
    halfThickness: 0.3,
  }),
  settings: { stopsShots: true },
  initialState: () => ({}),
})
