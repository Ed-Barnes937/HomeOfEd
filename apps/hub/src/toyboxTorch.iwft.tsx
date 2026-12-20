import { expect } from '@playwright/experimental-ct-react'

import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { ToyboxPom } from './testing/ToyboxPom.ts'
import { ToyboxTorchPom } from './testing/ToyboxTorchPom.ts'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
})

test('in the dark a torch beam follows the pointer, with no control pressed', async ({
  page,
  mountApp,
}) => {
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()

  await new ToyboxTorchPom(page).verifyBeamFollowsThePointer()
})

for (const { name, width, height } of [
  { name: 'desktop', width: 1440, height: 800 },
  { name: 'phone', width: 390, height: 844 },
]) {
  test(`before any pointer the beam rests where the prototype rests it, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await mountApp()
    await new ToyboxPom(page).verifyIsShown()

    await new ToyboxTorchPom(page).verifyBeamRestsWhereThePrototypeRestsIt()
  })
}

test('there is no Torch button, in the dark or the light', async ({ page, mountApp }) => {
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()
  const torch = new ToyboxTorchPom(page)

  await torch.verifyNoTorchButton()
  await torch.switchToLight()
  await torch.verifyNoTorchButton()
})

test('a toy reached by keyboard is lit, however dark the room', async ({ page, mountApp }) => {
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()

  await new ToyboxTorchPom(page).verifyKeyboardFocusLightsAToyInTheDark()
})

for (const by of ['hover', 'keyboard'] as const) {
  test(`a toy made hot by ${by} in the dark reacts as plainly by torchlight as in an evenly lit room`, async ({
    page,
    mountApp,
  }) => {
    await mountApp()
    await new ToyboxPom(page).verifyIsShown()

    await new ToyboxTorchPom(page).verifyHotToyReactsAsPlainlyByTorchlight('Fleet', by)
  })
}

for (const { name, width, height } of [
  { name: 'desktop', width: 1440, height: 800 },
  { name: 'phone', width: 390, height: 844 },
]) {
  test(`the theme toggle, hint and shell corner are not dimmed by the torch, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await mountApp()
    await new ToyboxPom(page).verifyIsShown()
    const torch = new ToyboxTorchPom(page)

    await torch.pointFarFromTheChrome()
    const withTorch = await torch.settledBrightnessOfChrome()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const evenlyLit = await torch.settledBrightnessOfChrome()
    evenlyLit.forEach((brightness, i) => expect(brightness).toBeCloseTo(withTorch[i]!, -1))
  })

  test(`the top-left corner keeps clear only the theme toggle and the hint, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await mountApp()
    await new ToyboxPom(page).verifyIsShown()

    await new ToyboxTorchPom(page).verifyCornerKeepsClearOnlyTheToggleAndTheHint()
  })
}

test('every label reads at 4.5:1 or better in the dark', async ({ page, mountApp }) => {
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()

  await new ToyboxTorchPom(page).verifyEveryLabelReadsAtLeast(4.5)
})

test('every label reads at 4.5:1 or better in the light', async ({ page, mountApp }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()

  await new ToyboxTorchPom(page).verifyEveryLabelReadsAtLeast(4.5)
})

test('the hint reads at 4.5:1 or better on every floor board in the light', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()

  await new ToyboxTorchPom(page).verifyHintReadsAtLeastOnEveryBoard(4.5)
})

test.describe('under reduced motion', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  })

  test('a room switched to dark is evenly lit, with no beam', async ({ page, mountApp }) => {
    await mountApp()
    await new ToyboxPom(page).verifyIsShown()
    const torch = new ToyboxTorchPom(page)

    await torch.switchToDark()
    await torch.verifyRoomEvenlyLit()
  })
})

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true })

  test('the torch beam goes where a finger touches', async ({ page, mountApp }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await mountApp()
    await new ToyboxPom(page).verifyIsShown()

    await new ToyboxTorchPom(page).verifyBeamFollowsThePointer('finger')
  })

  test('the torch beam follows a finger dragged across the floor, which the page never takes for a scroll', async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await mountApp()
    await new ToyboxPom(page).verifyIsShown()

    await new ToyboxTorchPom(page).verifyAFingerDraggedAcrossTheFloorCarriesTheBeam()
  })
})
