import { runHeadless } from '../runner/headless/index.ts'
import type { PlayedMatch } from './compareRuns.ts'
import { fixtureMatch } from './fixtureMatch.ts'

export async function playFixtureMatch(): Promise<PlayedMatch> {
  const { fingerprints, ranking, over } = await runHeadless(fixtureMatch)
  return { fingerprints, ranking, over }
}

Object.assign(window, { playFixtureMatch })
