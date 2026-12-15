import { definePartKind } from '../engine/index.ts'

export const peg = definePartKind({
  name: 'peg',
  layer: 'marble',
  settings: { stopsShots: false },
  shape: () => ({ type: 'circle', radius: 0.5 }),
  initialState: () => ({}),
})
