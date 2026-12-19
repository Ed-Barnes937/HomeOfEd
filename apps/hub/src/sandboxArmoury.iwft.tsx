import { expect } from '@playwright/experimental-ct-react'

import { ArmouryToyPom } from './testing/ArmouryToyPom.ts'
import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { SandboxPom } from './testing/SandboxPom.ts'

test('under reduced motion Armoury shows one settled frame, and a poke settles it on a new one', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  const frames = await SandboxPom.countAnimationFrames(page)
  await mountApp()
  const sandbox = new SandboxPom(page)
  const armoury = new ArmouryToyPom(page)

  await sandbox.verifyStaticAndPainted()
  await armoury.verifyIsShown()
  await armoury.pokeSwordAndVerifyTheStageChanged()
  await sandbox.verifyStaticAndPainted()
  expect(await frames()).toBe(0)
})

test('Armoury is not drawn when it is switched off', async ({ page, mountApp }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenSwitchedOff(page, ['armoury'])
  await mountApp()
  const sandbox = new SandboxPom(page)

  await sandbox.verifyStaticAndPainted()
  await sandbox.verifyAbsent('Armoury')
  await new ArmouryToyPom(page).verifyNotDrawn()
})
