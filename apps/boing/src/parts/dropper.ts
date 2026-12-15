import { definePartKind, type PartKind } from '../engine/index.ts'

const SIDEWAYS_NUDGE = 0.5

export function dropper(everySteps: number): PartKind {
  return definePartKind({
    name: 'dropper',
    layer: 'marble',
    shape: () => null,
    initialState: () => ({ stepsToRelease: 0 }),
    onStep(part, state, world) {
      if (state.stepsToRelease === 0) {
        world.releaseMarble(part, (world.nextFraction() - 0.5) * SIDEWAYS_NUDGE)
        state.stepsToRelease = everySteps
      }
      state.stepsToRelease--
    },
  })
}
