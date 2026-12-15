import { definePartKind } from '../engine/index.ts'

export const cannon = definePartKind({
  name: 'cannon',
  layer: 'marble',
  settings: { stopsShots: false },
  turns: true,
  cannon: { firingStyle: 'steady' },
  shape: () => ({ type: 'circle', radius: 1 }),
  initialState: () => ({}),
})
