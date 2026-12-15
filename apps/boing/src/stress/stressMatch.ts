import { coreDestructionMapContext, loadMap } from '../maps/index.ts'
import type { HeadlessMatch } from '../runner/headless/index.ts'
import stressMap from './stressMap.json'

const loadedStressMap = loadMap(stressMap, coreDestructionMapContext)

if (!loadedStressMap.ok) {
  throw new Error(`the stress map no longer loads: ${loadedStressMap.reason}`)
}

export const STRESS_SEED = 20261215

export const STRESS_STEPS = 2700

export const STRESS_CAPS_HELD_FROM_STEP = 1700

export const stressMatch: HeadlessMatch = {
  map: loadedStressMap.map,
  seed: STRESS_SEED,
  steps: STRESS_STEPS,
  checkpointEvery: STRESS_STEPS,
  rules: {
    dropperEverySteps: 4,
    stillStepsToFade: 1_000_000,
    cannonBeatSteps: 1,
    shotFlightSteps: 2000,
  },
}
