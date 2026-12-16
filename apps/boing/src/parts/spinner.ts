import { definePartKind } from '../engine/index.ts'

const STEPS_PER_CIRCLE = 240
const SHORTEST = 2

export const spinner = definePartKind({
  name: 'spinner',
  layer: 'marble',
  startSize: 12,
  sizes: { smallest: 6, largest: 24, step: 3 },
  settings: { direction: 1 },
  settingChoices: { direction: [1, -1] },
  mirroredSettings: ['direction'],
  shape: (part) => ({
    type: 'box',
    halfLength: Math.max(part.size, SHORTEST) / 2,
    halfThickness: 0.3,
  }),
  spinStepsPerCircle: (part) =>
    part.setting.direction === -1 ? -STEPS_PER_CIRCLE : STEPS_PER_CIRCLE,
  initialState: () => ({}),
})
