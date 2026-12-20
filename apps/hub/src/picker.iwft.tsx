import { HomePagePom } from './testing/HomePagePom.ts'
import { playAs } from './testing/familySession.ts'
import { test } from './testing/iwftTest.tsx'

test('choosing a home swaps it in place, and the choice survives a remount', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenExtraHomes(page)
  await HomePagePom.givenSavedHome(page, 'polish')
  const { root } = await mountApp()
  await root.verifyHomeIsShown('polish')
  await root.markThePageAsLoaded()

  await root.openHomePicker()
  await root.chooseHome('Console')
  await root.verifyHomeIsShown('test-console')
  await root.verifyPageWasNotReloaded()

  await root.openWhosPlayingChip('Sign in')
  await root.verifyOnAccountPage()
  await root.goBackInHistory()
  await root.verifyHomeIsShown('test-console')
})

test('the picker lists every registered home and marks the current one for a screen reader', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenExtraHomes(page)
  await HomePagePom.givenSavedHome(page, 'polish')
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.openHomePicker()
  await root.verifyHomeOptionsAre(['Cards', 'Sandbox', 'Toy box', 'Console'])
  await root.verifyHomeIsMarked('Cards')
  await root.verifyHomeOptionsAreTouchSized()
})

test('the picker works by keyboard alone, and Escape returns focus to the button', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenExtraHomes(page)
  await HomePagePom.givenSavedHome(page, 'polish')
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.focusHomesButton()
  await page.keyboard.press('Enter')
  await root.verifyHomeOptionHasFocus('Cards')
  await page.keyboard.press('ArrowRight')
  await root.verifyHomeOptionHasFocus('Sandbox')
  await page.keyboard.press('ArrowRight')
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
    for (const player of ['Robin', null] as const) {
      const who = player ?? 'signed out'
      test(`the corner controls sit clear of the home at ${width}x${height}, ${colorScheme}, ${who}`, async ({
        page,
        mountApp,
      }) => {
        await page.setViewportSize({ width, height })
        await page.emulateMedia({ colorScheme })
        if (player !== null) await playAs(page, player)
        await HomePagePom.givenSavedHome(page, 'polish')
        const { root } = await mountApp()
        await root.verifyIsShown()

        await root.verifyCornerControlsAreClear()
        await root.verifyCornerControlsCoverNeitherWordmarkNorToggle()
        await root.verifyCornerControlsCoverNoLink()
      })
    }
  }
}
