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
