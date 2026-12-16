import { expect } from '@playwright/experimental-ct-react'
import type { Page } from '@playwright/test'

import { MATCH_SOUNDS, type MatchSoundName } from './sound/index.ts'
import { test } from './testing/iwftTest.tsx'
import { THEMES } from './themes/index.ts'
import { VoiceProbe } from './testing/VoiceProbe.tsx'
import { VOICE_PROBE_KEY, type VoiceMeasure, type VoiceProbeApi } from './testing/voiceProbeApi.ts'

const LONGEST_MS: Readonly<Record<MatchSoundName, number>> = {
  marbleCollected: 250,
  marbleDoubled: 250,
  cannonFired: 250,
  shotsMet: 250,
  blockCracked: 250,
  blockBroke: 250,
  bumperBoing: 250,
  coreCracked: 400,
  coreBroke: 1000,
  matchWon: 2000,
}
const SHORTEST_WIN_MS = 1000
const LOUDEST_PEAK = 0.8
const QUIETEST_PEAK = 0.05
const MOST_HIGH_SHARE = 0.1
const OTHER_PITCH_OCTAVES = 0.2
const OTHER_LENGTH_OCTAVES = 0.4
const RATES = [0.96, 1, 1.04]

async function measure(
  page: Page,
  theme: string,
  name: MatchSoundName,
  rate: number,
): Promise<VoiceMeasure> {
  await expect.poll(() => page.evaluate((key) => key in window, VOICE_PROBE_KEY)).toBe(true)
  return page.evaluate(
    ({ key, theme, name, rate }) =>
      (window as unknown as Record<string, VoiceProbeApi>)[key]!.measure(theme, name, rate),
    { key: VOICE_PROBE_KEY, theme, name, rate },
  )
}

for (const { name: theme } of THEMES) {
  test(`every ${theme} match voice is short for its kind, soft, and well under full level at every variation`, async ({
    mount,
    page,
  }) => {
    await mount(<VoiceProbe />)

    for (const name of MATCH_SOUNDS) {
      for (const rate of RATES) {
        const heard = await measure(page, theme, name, rate)
        expect(heard.durationMs, `${name} at ${rate}`).toBeLessThanOrEqual(LONGEST_MS[name])
        expect(heard.peak, `${name} at ${rate}`).toBeLessThanOrEqual(LOUDEST_PEAK)
        expect(heard.peak, `${name} at ${rate}`).toBeGreaterThanOrEqual(QUIETEST_PEAK)
        expect(heard.highShare, `${name} at ${rate}`).toBeLessThanOrEqual(MOST_HIGH_SHARE)
      }
    }
    const win = await measure(page, theme, 'matchWon', 1)
    expect(win.durationMs).toBeGreaterThanOrEqual(SHORTEST_WIN_MS)
  })

  test(`every two ${theme} match voices differ in pitch or in length, and a higher rate sounds higher`, async ({
    mount,
    page,
  }) => {
    await mount(<VoiceProbe />)

    const heard = new Map<MatchSoundName, VoiceMeasure>()
    for (const name of MATCH_SOUNDS) {
      heard.set(name, await measure(page, theme, name, 1))
      const low = await measure(page, theme, name, 0.96)
      const high = await measure(page, theme, name, 1.04)
      expect(high.dominantHz, name).toBeGreaterThan(low.dominantHz)
    }
    for (const [at, one] of MATCH_SOUNDS.entries()) {
      for (const other of MATCH_SOUNDS.slice(at + 1)) {
        const a = heard.get(one)!
        const b = heard.get(other)!
        const pitchApart = Math.abs(Math.log2(a.dominantHz / b.dominantHz))
        const lengthApart = Math.abs(Math.log2(a.durationMs / b.durationMs))
        expect(
          pitchApart >= OTHER_PITCH_OCTAVES || lengthApart >= OTHER_LENGTH_OCTAVES,
          `${one} and ${other}: ${JSON.stringify([a, b])}`,
        ).toBe(true)
      }
    }
  })
}
