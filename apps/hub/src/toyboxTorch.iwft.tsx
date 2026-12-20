import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { ToyboxPom } from './testing/ToyboxPom.ts'
import { ToyboxTorchPom } from './testing/ToyboxTorchPom.ts'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
})

test('in the dark a torch beam follows the pointer', async ({ page, mountApp }) => {
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()

  await new ToyboxTorchPom(page).verifyBeamFollowsThePointer()
})

test('the torch switches off by keyboard, leaving the dark room evenly lit, and back on', async ({
  page,
  mountApp,
}) => {
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()
  const torch = new ToyboxTorchPom(page)

  await torch.switchTorchOffByKeyboard()
  await torch.verifyRoomEvenlyLit()
  await torch.switchTorchOn()
  await torch.verifyBeamFollowsThePointer()
})

test('a toy reached by keyboard is lit, however dark the room', async ({ page, mountApp }) => {
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()

  await new ToyboxTorchPom(page).verifyKeyboardFocusLightsAToyInTheDark()
})
