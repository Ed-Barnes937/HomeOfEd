import { slowFontDownloads, watchBoardText } from './testing/fontWatch.ts'
import { test } from './testing/iwftTest.tsx'
import { setTestTheme } from './testing/testTheme.ts'

test('Chalkboard writes in its own chalk font, served by the app itself', async ({
  mountApp,
  page,
}) => {
  await setTestTheme(page, 'chalkboard')
  const { root } = await mountApp()
  await root.startLevel(1)
  await root.verifyBoardShown()
  await root.verifyFontLoadedFromTheApp('Fleet Chalk')
})

test('a fresh player finds Chalkboard in the picker, locked until level 3', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.openThemePicker()
  await root.verifyThemeLockedUntilLevel('Chalkboard', 3)
  await root.verifyLockedThemeCannotBeChosen('Chalkboard')
})

test('on a slow connection the Chalkboard board waits for its chalk font, so no count is drawn in a stand-in font', async ({
  mountApp,
  page,
}) => {
  await setTestTheme(page, 'chalkboard')
  await slowFontDownloads(page, 2000)
  await watchBoardText(page, 'Fleet Chalk')
  const { root } = await mountApp()
  await root.startLevel(1)
  await root.verifyFontStillLoading('Fleet Chalk')
  await root.verifyBoardTextOnlyDrawnOnceFontLoaded()
})
