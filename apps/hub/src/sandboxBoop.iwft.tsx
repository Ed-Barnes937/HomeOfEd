import { expect } from '@playwright/experimental-ct-react'

import { BoopToyPom } from './testing/BoopToyPom.ts'
import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { SandboxPom } from './testing/SandboxPom.ts'

test('under reduced motion boop shows one settled frame, and a poke settles it with a cell toggled', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  const frames = await SandboxPom.countAnimationFrames(page)
  await mountApp()
  const sandbox = new SandboxPom(page)
  const boop = new BoopToyPom(page)

  await sandbox.verifyStaticAndPainted()
  await boop.verifyIsShown()
  await boop.pokeFirstLitCellAndVerifyItGoesDark()
  await sandbox.verifyStaticAndPainted()
  expect(await frames()).toBe(0)
})

test('boop is not drawn when it is switched off, while the floor band still shows', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenSwitchedOff(page, ['boop'])
  await mountApp()
  const sandbox = new SandboxPom(page)

  await sandbox.verifyStaticAndPainted()
  await sandbox.verifyAbsent('boop')
  await sandbox.verifyFloorBandIsDrawn(64)
  await new BoopToyPom(page).verifyNotDrawn()
})
