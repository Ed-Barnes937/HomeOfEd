import { expect } from '@playwright/experimental-ct-react'
import type { Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

import { EDITOR_SOUNDS, MATCH_SOUNDS, type MatchSoundName } from './sound/index.ts'
import { test } from './testing/iwftTest.tsx'
import { RecordingProbe } from './testing/RecordingProbe.tsx'
import { RECORDING_PROBE_KEY, type RecordingProbeApi } from './testing/recordingProbeApi.ts'
import { VoiceProbe } from './testing/VoiceProbe.tsx'
import { VOICE_PROBE_KEY, type VoiceMeasure, type VoiceProbeApi } from './testing/voiceProbeApi.ts'
import { pixelsSounds } from './themes/pixels/sounds.ts'

const PIXELS = 'pixels'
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

test('every pixels match voice is short for its kind, soft, and well under full level at every variation', async ({
  mount,
  page,
}) => {
  await mount(<VoiceProbe themeName={PIXELS} />)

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

test('every two pixels match voices differ in pitch or in length, and a higher rate sounds higher', async ({
  mount,
  page,
}) => {
  await mount(<VoiceProbe themeName={PIXELS} />)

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

test('pixels plays each shared recording through its crunch, quieter than the recording itself and never shrill', async ({
  mount,
  page,
}) => {
  await mount(<RecordingProbe themeName={PIXELS} />)
  await expect.poll(() => page.evaluate((key) => key in window, RECORDING_PROBE_KEY)).toBe(true)

  for (const name of EDITOR_SOUNDS) {
    const voice = pixelsSounds[name]
    if (voice.kind !== 'recorded') throw new Error(`${name} is not a recording`)
    const bytes = readFileSync(`public${voice.file}`).toString('base64')
    const [plain, treated] = await page.evaluate(
      ({ key, name, bytes }) => {
        const probe = (window as unknown as Record<string, RecordingProbeApi>)[key]!
        return Promise.all([probe.measure(name, bytes, false), probe.measure(name, bytes, true)])
      },
      { key: RECORDING_PROBE_KEY, name, bytes },
    )
    expect(treated.peak, name).toBeLessThan(plain.peak)
    expect(treated.peak, name).toBeGreaterThanOrEqual(QUIETEST_PEAK)
    expect(treated.highShare, name).toBeLessThanOrEqual(MOST_HIGH_SHARE)
  }
})

test('the sound board plays pixels once it is chosen there', async ({ mountApp, page }) => {
  const { root } = await mountApp()
  await root.openSoundBoard()

  await page.getByRole('button', { name: PIXELS, exact: true }).click()
  await root.soundBoardButton('stamp', 'Play').click()

  await expect.poll(() => root.recordingsPlayed()).toEqual([pixelsSounds.stamp])
})

test('once pixels is picked, the editor plays its sounds', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.paintbrush.click()
  await root.themePicture('Pixels').click()
  await root.paintbrush.click()
  await root.pressPart('Peg')

  await expect.poll(async () => (await root.recordingsPlayed()).at(-1)).toEqual(pixelsSounds.click)
})
