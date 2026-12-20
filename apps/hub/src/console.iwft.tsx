import { APPS, releasedApps, unreleasedApps } from './pages/appRegistry.ts'
import { ConsolePom } from './testing/ConsolePom.ts'
import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'

const [first, second, third] = releasedApps()
const heig = unreleasedApps()[0]!
const last = APPS.at(-1)!

const SIZES = [
  { name: 'desktop', width: 1440, height: 800 },
  { name: 'phone', width: 390, height: 844 },
]

test.beforeEach(async ({ page }) => {
  await HomePagePom.givenSavedHome(page, 'console')
})

async function mountConsole(
  mountApp: () => Promise<unknown>,
  page: Parameters<typeof HomePagePom.givenSavedHome>[0],
): Promise<ConsolePom> {
  await mountApp()
  const console = new ConsolePom(page)
  await console.verifyIsShown()
  return console
}

for (const { name, width, height } of SIZES) {
  test(`every released app has a link by its name whichever tile is focused, and HEIG is no link, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    const console = await mountConsole(mountApp, page)
    await console.verifyTileOrder(APPS)

    for (const [i, app] of APPS.entries()) {
      if (i > 0) await console.press('ArrowRight')
      await console.verifyFocused(app)
      await console.verifyEveryReleasedAppIsALink(APPS)
      await console.verifyUnreleasedAppIsPresentButNoLink(heig)
    }
  })
}

test('the arrow keys move focus one tile at a time and stop at the ends', async ({
  page,
  mountApp,
}) => {
  const console = await mountConsole(mountApp, page)
  await console.verifyFocused(first!)

  await console.press('ArrowLeft')
  await console.verifyFocused(first!)
  await console.press('ArrowRight')
  await console.press('ArrowRight')
  await console.verifyFocused(third!)
  await console.press('ArrowLeft')
  await console.verifyFocused(second!)
  await console.press('End')
  await console.press('ArrowRight')
  await console.verifyFocused(last)
  await console.press('Home')
  await console.verifyFocused(first!)
})

test('a tap on another tile focuses it without opening it, and a tap on the focused tile opens it', async ({
  page,
  mountApp,
}) => {
  const console = await mountConsole(mountApp, page)
  await console.givenAppPagesAnswer(APPS)

  await console.tapTile(third!)
  await console.verifyFocused(third!)
  await console.verifyStillHome()

  await console.tapTile(third!)
  await console.verifyOpened(third!)
})

test('a tap on the hero opens the focused app', async ({ page, mountApp }) => {
  const console = await mountConsole(mountApp, page)
  await console.givenAppPagesAnswer(APPS)
  await console.press('ArrowRight')
  await console.verifyFocused(second!)

  await console.tapHero()
  await console.verifyOpened(second!)
})

test('Enter opens the focused released app', async ({ page, mountApp }) => {
  const console = await mountConsole(mountApp, page)
  await console.givenAppPagesAnswer(APPS)
  await console.press('ArrowRight')
  await console.press('ArrowRight')

  await console.press('Enter')
  await console.verifyOpened(third!)
})

test('HEIG opens nothing by Enter, by a tap on its tile or by a tap on the hero', async ({
  page,
  mountApp,
}) => {
  const console = await mountConsole(mountApp, page)
  await console.givenAppPagesAnswer(APPS)

  await console.tapTile(heig)
  await console.verifyFocused(heig)
  await console.press('Enter')
  await console.verifyStillHome()
  await console.tapTile(heig)
  await console.verifyStillHome()
  await console.tapHero()
  await console.verifyStillHome()
  await console.verifyFocused(heig)
})

test('the wheel over the row steps focus once per turn', async ({ page, mountApp }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  const console = await mountConsole(mountApp, page)

  await console.turnWheelOverRow(100)
  await console.verifyFocused(second!)
  await page.waitForTimeout(250)
  await console.turnWheelOverRow(100)
  await console.verifyFocused(third!)
  await page.waitForTimeout(250)
  await console.turnWheelOverRow(-100)
  await console.verifyFocused(second!)
})

test.describe('on a touch phone', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

  test('a swipe along the row moves focus to the tile it settles on', async ({
    page,
    mountApp,
  }) => {
    const console = await mountConsole(mountApp, page)
    await console.verifyFocused(first!)

    await console.swipeRowLeft(300)
    await console.verifyFocusMovedPastTheFirstTile(APPS)
    await console.verifyFocusedTileIsCentred()
  })
})
