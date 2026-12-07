import { test } from './testing/iwftTest.tsx'

test('the board canvas fills the window', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.startLevel(1)
  await root.verifyBoardShown()
  await root.verifyBoardFillsWindow()
  await root.verifyBoardResolutionMatchesWindow()
})

test('the board canvas follows the window when it is resized', async ({ mountApp, page }) => {
  const { root } = await mountApp()
  await root.startLevel(1)
  await page.setViewportSize({ width: 640, height: 480 })
  await root.verifyBoardFillsWindow()
  await root.verifyBoardResolutionMatchesWindow()
  await page.setViewportSize({ width: 1100, height: 700 })
  await root.verifyBoardFillsWindow()
  await root.verifyBoardResolutionMatchesWindow()
})
