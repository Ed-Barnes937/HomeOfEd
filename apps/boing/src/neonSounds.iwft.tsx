import { expect } from '@playwright/experimental-ct-react'
import type { Page } from '@playwright/test'

import { MATCH_SOUNDS, type MatchSoundName } from './sound/index.ts'
import { test } from './testing/iwftTest.tsx'
import { VoiceProbe } from './testing/VoiceProbe.tsx'
import { VOICE_PROBE_KEY, type VoiceMeasure, type VoiceProbeApi } from './testing/voiceProbeApi.ts'
import { neonSounds } from './themes/neon/sounds.ts'

const NEON = 'neon'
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

async function measure(page: Page, name: MatchSoundName, rate: number): Promise<VoiceMeasure> {
  await expect.poll(() => page.evaluate((key) => key in window, VOICE_PROBE_KEY)).toBe(true)
  return page.evaluate(
    ({ key, name, rate }) =>
      (window as unknown as Record<string, VoiceProbeApi>)[key]!.measure(name, rate),
    { key: VOICE_PROBE_KEY, name, rate },
  )
}

test('every neon match voice is short for its kind, soft, and well under full level at every variation', async ({
  mount,
  page,
}) => {
  await mount(<VoiceProbe themeName={NEON} />)

  for (const name of MATCH_SOUNDS) {
    for (const rate of RATES) {
      const heard = await measure(page, name, rate)
      expect(heard.durationMs, `${name} at ${rate}`).toBeLessThanOrEqual(LONGEST_MS[name])
      expect(heard.peak, `${name} at ${rate}`).toBeLessThanOrEqual(LOUDEST_PEAK)
      expect(heard.peak, `${name} at ${rate}`).toBeGreaterThanOrEqual(QUIETEST_PEAK)
      expect(heard.highShare, `${name} at ${rate}`).toBeLessThanOrEqual(MOST_HIGH_SHARE)
    }
  }
  const win = await measure(page, 'matchWon', 1)
  expect(win.durationMs).toBeGreaterThanOrEqual(SHORTEST_WIN_MS)
})

test('every two neon match voices differ in pitch or in length, and a higher rate sounds higher', async ({
  mount,
  page,
}) => {
  await mount(<VoiceProbe themeName={NEON} />)

  const heard = new Map<MatchSoundName, VoiceMeasure>()
  for (const name of MATCH_SOUNDS) {
    heard.set(name, await measure(page, name, 1))
    const low = await measure(page, name, 0.96)
    const high = await measure(page, name, 1.04)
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

test('the sound board plays neon once it is chosen there', async ({ mountApp, page }) => {
  const { root } = await mountApp()
  await root.openSoundBoard()

  await page.getByRole('button', { name: NEON, exact: true }).click()
  await root.soundBoardButton('stamp', 'Play').click()

  await expect.poll(() => root.recordingsPlayed()).toEqual([neonSounds.stamp])
})

test('once neon is picked, the editor plays its sounds, and still does after a reopen', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.paintbrush.click()
  await root.themePicture('Neon').check()
  await root.paintbrush.click()
  await root.pressPart('Peg')
  await expect.poll(async () => (await root.recordingsPlayed()).at(-1)).toEqual(neonSounds.click)

  await root.reopen()
  await root.pressPart('Block')
  await expect.poll(() => root.recordingsPlayed()).toEqual([neonSounds.click])
})
