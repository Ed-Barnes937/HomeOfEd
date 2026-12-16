import { expect } from '@playwright/experimental-ct-react'

import { CEILINGS } from './sound/ceilings.ts'
import { MATCH_SOUNDS, SOUND_LIST } from './sound/index.ts'
import { test } from './testing/iwftTest.tsx'

const MATCH_SOUND_NAMES: readonly string[] = MATCH_SOUNDS
const BURST_DONE_MS = 1500

test('the sound board plays every sound on the list, each from its own button', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.openSoundBoard()

  for (const [index, sound] of SOUND_LIST.entries()) {
    await root.soundBoardButton(sound, MATCH_SOUND_NAMES.includes(sound) ? 'Left' : 'Play').click()
    await expect.poll(async () => (await root.soundsPlayed())[index]).toBe(sound)
  }
  expect(await root.soundsPlayed()).toEqual([...SOUND_LIST])
})

test('a match sound on the board can come from either side, leaning to that side', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.openSoundBoard()

  await root.soundBoardButton('cannonFired', 'Left').click()
  await expect.poll(() => root.soundPans()).toHaveLength(1)
  await root.soundBoardButton('cannonFired', 'Right').click()
  await expect.poll(() => root.soundPans()).toHaveLength(2)

  const [left, right] = await root.soundPans()
  expect(left).toBeLessThan(0)
  expect(right).toBeGreaterThan(0)
})

test('a burst fires one kind as fast as a busy match, and its ceiling thins it out', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.openSoundBoard()

  await root.soundBoardButton('bumperBoing', 'Burst').click()
  await page.waitForTimeout(BURST_DONE_MS)

  const heard = await root.soundsPlayed()
  expect(heard.every((sound) => sound === 'bumperBoing')).toBe(true)
  expect(heard.length).toBeGreaterThan(1)
  expect(heard.length).toBeLessThanOrEqual(CEILINGS.bumperBoing.perSecond! * 2)
})

test('the board runs a real match at 4x with sound, and stopping it stops the sound', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.openSoundBoard()

  await page.getByRole('button', { name: '4x', exact: true }).click()
  await page.getByRole('button', { name: 'Run the starter match', exact: true }).click()
  await expect
    .poll(async () =>
      (await root.soundsPlayed()).filter((name) => MATCH_SOUND_NAMES.includes(name)),
    )
    .not.toEqual([])

  await page.getByRole('button', { name: 'Stop the match', exact: true }).click()
  const stopped = await root.soundsPlayed()
  await page.waitForTimeout(500)
  expect(await root.soundsPlayed()).toEqual(stopped)
})

test('the board plays the chosen theme, so pixels can be heard sound by sound', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.openSoundBoard()
  await expect(page.getByRole('button', { name: 'toy box', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  await page.getByRole('button', { name: 'pixels', exact: true }).click()
  await expect(page.getByRole('button', { name: 'pixels', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  for (const [index, sound] of SOUND_LIST.entries()) {
    await root.soundBoardButton(sound, MATCH_SOUND_NAMES.includes(sound) ? 'Left' : 'Play').click()
    await expect.poll(async () => (await root.soundsPlayed())[index]).toBe(sound)
  }

  expect(await root.soundsPlayedFrom('pixels')).toEqual(SOUND_LIST.map(() => true))
})
