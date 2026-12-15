import { runHeadless } from '../runner/headless/index.ts'
import { STRESS_CAPS_HELD_FROM_STEP, stressMatch } from '../stress/stressMatch.ts'
import type { PlayedMatch } from './compareRuns.ts'
import { fixtureMatch } from './fixtureMatch.ts'
import type { TimedStress } from './stressTiming.ts'
import { meanOfWindows } from './stressTiming.ts'

export async function playFixtureMatch(): Promise<PlayedMatch> {
  const { fingerprints, ranking, over } = await runHeadless(fixtureMatch)
  return { fingerprints, ranking, over }
}

export async function timeStressMatch(): Promise<TimedStress> {
  const { stepMillis, snapshot } = await runHeadless(stressMatch)
  return {
    windowMeans: meanOfWindows(stepMillis.slice(STRESS_CAPS_HELD_FROM_STEP)),
    parts: snapshot.parts.length,
    marbles: snapshot.marbles.length,
    shots: snapshot.shots.length,
  }
}

Object.assign(window, { playFixtureMatch, timeStressMatch })
