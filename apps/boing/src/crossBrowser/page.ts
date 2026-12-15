import { runHeadless } from '../runner/headless/index.ts'
import type { RunRecord } from './compareRuns.ts'
import { fixtureMatch } from './fixtureMatch.ts'

export async function playFixtureMatch(): Promise<RunRecord> {
  const { fingerprints, ranking } = await runHeadless(fixtureMatch)
  return { fingerprints, ranking }
}

Object.assign(window, { playFixtureMatch })
