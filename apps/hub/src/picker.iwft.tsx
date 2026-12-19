import { HomePagePom } from './testing/HomePagePom.ts'
import { playAs } from './testing/familySession.ts'
import { test } from './testing/iwftTest.tsx'

test('choosing a home swaps it in place, and the choice survives a remount', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenExtraHomes(page)
  const { root } = await mountApp()
  await root.verifyHomeIsShown('polish')
  await root.markThePageAsLoaded()

  await root.openHomePicker()
  await root.chooseHome('Toy box')
  await root.verifyHomeIsShown('test-toybox')
  await root.verifyPageWasNotReloaded()

  await root.openWhosPlayingChip('Sign in')
  await root.verifyOnAccountPage()
  await root.goBackInHistory()
  await root.verifyHomeIsShown('test-toybox')
})

test('the picker lists every registered home and marks the current one for a screen reader', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenExtraHomes(page)
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.openHomePicker()
  await root.verifyHomeOptionsAre(['Cards', 'Toy box', 'Console'])
  await root.verifyHomeIsMarked('Cards')
  await root.verifyHomeOptionsAreTouchSized()
})

test('the picker works by keyboard alone, and Escape returns focus to the button', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenExtraHomes(page)
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.focusHomesButton()
  await page.keyboard.press('Enter')
  await root.verifyHomeOptionHasFocus('Cards')
  await page.keyboard.press('ArrowRight')
  await root.verifyHomeOptionHasFocus('Toy box')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await root.verifyHomeOptionHasFocus('Cards')
  await page.keyboard.press('ArrowLeft')
  await root.verifyHomeOptionHasFocus('Console')
  await page.keyboard.press('Space')
  await root.verifyHomeIsShown('test-console')
  await root.verifyHomeSheetIsClosed()
  await root.verifyHomesButtonHasFocus()

  await page.keyboard.press('Space')
  await root.verifyHomeIsMarked('Console')
  await page.keyboard.press('Escape')
  await root.verifyHomeSheetIsClosed()
  await root.verifyHomesButtonHasFocus()
  await root.verifyHomeIsShown('test-console')
})

test('the sheet opens with no animation under reduced motion, and with one otherwise', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const { root } = await mountApp()
  await root.openHomePicker()
  await root.verifyHomeSheetAnimates(false)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await root.verifyHomeSheetAnimates(true)
})

for (const [width, height] of [
  [1440, 800],
  [390, 844],
] as const) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`the homes button and the player circle sit clear at ${width}x${height}, ${colorScheme}`, async ({
      page,
      mountApp,
    }) => {
      await page.setViewportSize({ width, height })
      await page.emulateMedia({ colorScheme })
      await playAs(page, 'Robin')
      const { root } = await mountApp()
      await root.verifyIsShown()

      await root.verifyCornerControlsAreClear('Robin')
      await root.verifyCornerControlsCoverNeitherWordmarkNorToggle()
    })
  }
}
