import { runHeadless } from '../runner/headless/index.ts'
import { STRESS_CAPS_HELD_FROM_STEP, stressMatch } from '../stress/stressMatch.ts'
import { loadCalibration } from './calibration.ts'
import type { PlayedMatch } from './compareRuns.ts'
import { fixtureMatch } from './fixtureMatch.ts'
import type { TimedStress } from './stressTiming.ts'
import { meanOfWindows, WINDOW_STEPS } from './stressTiming.ts'

export async function playFixtureMatch(): Promise<PlayedMatch> {
  const { fingerprints, ranking, over } = await runHeadless(fixtureMatch)
  return { fingerprints, ranking, over }
}

export async function timeStressMatch(): Promise<TimedStress> {
  const calibration = await loadCalibration()
  calibration.timeBurst()
  const calibrationMeans: number[] = []
  const { stepMillis, snapshot } = await runHeadless({
    ...stressMatch,
    afterStep: (step) => {
      const sinceCaps = step - STRESS_CAPS_HELD_FROM_STEP
      if (sinceCaps >= 0 && sinceCaps % WINDOW_STEPS === 0) {
        calibrationMeans.push(calibration.timeBurst())
      }
    },
  })
  return {
    windowMeans: meanOfWindows(stepMillis.slice(STRESS_CAPS_HELD_FROM_STEP)),
    calibrationMeans,
    parts: snapshot.parts.length,
    marbles: snapshot.marbles.length,
    shots: snapshot.shots.length,
  }
}

Object.assign(window, { playFixtureMatch, timeStressMatch })
