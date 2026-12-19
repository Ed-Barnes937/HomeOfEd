import { expect } from '@playwright/experimental-ct-react'

import { FleetToyPom } from './testing/FleetToyPom.ts'
import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { SandboxPom } from './testing/SandboxPom.ts'

test('under reduced motion Fleet shows one settled frame, and a poke settles it on a new one', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  const frames = await SandboxPom.countAnimationFrames(page)
  await mountApp()
  const sandbox = new SandboxPom(page)
  const fleet = new FleetToyPom(page)

  await sandbox.verifyStaticAndPainted()
  await fleet.verifyIsShown()
  await fleet.pokeHomePlanetAndVerifyTheStageChanged()
  await sandbox.verifyStaticAndPainted()
  expect(await frames()).toBe(0)
})

test('Fleet is not drawn when it is switched off', async ({ page, mountApp }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenSwitchedOff(page, ['fleet'])
  await mountApp()
  const sandbox = new SandboxPom(page)

  await sandbox.verifyStaticAndPainted()
  await sandbox.verifyAbsent('Fleet')
  await new FleetToyPom(page).verifyNotDrawn()
})
