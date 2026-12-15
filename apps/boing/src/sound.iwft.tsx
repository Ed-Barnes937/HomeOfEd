import { expect } from '@playwright/experimental-ct-react'

import { MATCH_SOUNDS } from './sound/index.ts'
import { test } from './testing/iwftTest.tsx'

const GAP_PAST_STAMP_MS = 120
const MATCH_SOUND_NAMES: readonly string[] = MATCH_SOUNDS

test('the speaker button is on at first open and its setting is remembered on the device', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await expect(root.speaker).toBeChecked()

  await root.pressPart('Peg')
  await expect.poll(() => root.soundsPlayed()).toEqual(['click'])

  await root.speaker.click()
  await expect(root.speaker).not.toBeChecked()
  await root.pressPart('Block')
  await root.tapArena(21, 61)
  expect(await root.soundsPlayed()).toEqual(['click'])

  await root.reopen()
  await expect(root.speaker).not.toBeChecked()
  await root.pressPart('Peg')
  expect(await root.soundsPlayed()).toEqual([])

  await root.speaker.click()
  await expect(root.speaker).toBeChecked()
  await expect.poll(() => root.soundsPlayed()).toEqual(['click'])
})

test('a stamp, a refused stamp, Play and Pause each sound, and a run is heard until paused', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.pressPart('Core')
  await root.tapArena(30, 40)
  await expect.poll(() => root.soundsPlayed()).toEqual(['click', 'stamp'])
  await page.waitForTimeout(GAP_PAST_STAMP_MS)
  await root.tapArena(30, 50)
  await expect.poll(() => root.soundsPlayed()).toEqual(['click', 'stamp', 'stamp'])
  await page.waitForTimeout(GAP_PAST_STAMP_MS)
  await root.tapArena(30, 60)
  await expect.poll(() => root.soundsPlayed()).toEqual(['click', 'stamp', 'stamp', 'noneLeft'])

  await root.press('Play')
  await expect
    .poll(async () => (await root.soundsPlayed()).slice(4))
    .toEqual(expect.arrayContaining(['click']))
  await expect
    .poll(async () =>
      (await root.soundsPlayed()).filter((name) => MATCH_SOUND_NAMES.includes(name)),
    )
    .not.toEqual([])

  await root.press('Pause')
  const paused = await root.soundsPlayed()
  expect(paused[paused.length - 1]).toBe('click')
  await page.waitForTimeout(GAP_PAST_STAMP_MS * 4)
  expect(await root.soundsPlayed()).toEqual(paused)
})
