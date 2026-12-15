import { expect } from '@playwright/experimental-ct-react'

import { test } from './testing/iwftTest.tsx'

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
