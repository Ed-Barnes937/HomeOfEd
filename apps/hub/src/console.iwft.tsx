import { expect } from '@playwright/experimental-ct-react'

import { appDates } from './pages/appDates.ts'
import { APPS, type AppEntry, releasedApps, unreleasedApps } from './pages/appRegistry.ts'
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

test('on a desktop the row stays put while arrows and the wheel step to tiles already in view', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  const console = await mountConsole(mountApp, page)

  for (let step = 0; step < 3; step++) {
    await console.press('ArrowRight')
    await console.verifyRowStaysPutWithTheFocusedTileWhole()
  }
  await console.press('ArrowLeft')
  await console.verifyRowStaysPutWithTheFocusedTileWhole()
  await console.turnWheelOverRow(100)
  await console.verifyRowStaysPutWithTheFocusedTileWhole()
  await console.turnWheelOverRow(-100)
  await console.verifyRowStaysPutWithTheFocusedTileWhole()
})

test('on a desktop arrows and the wheel never ask the row to bring a tile already whole in view into view', async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  const console = await mountConsole(mountApp, page)
  const scrollIntoViewCalls = await ConsolePom.countScrollIntoView(page)

  await console.press('ArrowRight')
  await console.verifyFocused(second!)
  await console.press('ArrowRight')
  await console.verifyFocused(third!)
  await console.press('ArrowLeft')
  await console.verifyFocused(second!)
  await console.turnWheelOverRow(100)
  await console.verifyFocused(third!)
  await page.waitForTimeout(250)
  await console.turnWheelOverRow(-100)
  await console.verifyFocused(second!)
  await console.verifyRowStaysPutWithTheFocusedTileWhole()

  expect(await scrollIntoViewCalls()).toBe(0)
})

const KITE: AppEntry = {
  id: 'kite',
  name: 'Kites on the hill',
  status: 'LIVE',
  kind: 'boids',
  href: 'https://kite.homeofed.com',
  blurb: 'Fly a kite on a long string.',
}

for (const { name, width, height } of SIZES) {
  test(`an app added to the registry gets a tile, a hero with a fitted name and a colour of its own, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await HomePagePom.givenAnotherApp(page, KITE)
    const console = await mountConsole(mountApp, page)
    await console.verifyTileOrder([...APPS, KITE])

    await console.press('End')
    await console.verifyFocused(KITE)
    await console.verifyHeroPlays(KITE)
    await console.verifyHeroNameFits()
    await console.verifyScreenColourIsItsOwn([...APPS, KITE])
  })
}

test('the not-yet-released app gets a sleepy hero with its registry blurb and nothing to play', async ({
  page,
  mountApp,
}) => {
  const console = await mountConsole(mountApp, page)
  await console.press('End')
  await console.verifyFocused(heig)

  await console.verifyHeroIsAsleep(heig)
})

test("the hero blurb reads clearly on every app's screen, in the light and the dark theme", async ({
  page,
  mountApp,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await HomePagePom.givenAnotherApp(page, KITE)
  const console = await mountConsole(mountApp, page)

  await console.verifyBlurbReadsClearlyOnEveryScreen([...APPS, KITE])
  await console.toggleTheme()
  await console.verifyBlurbReadsClearlyOnEveryScreen([...APPS, KITE])
})

const silt = appDates('silt')
const siltApp = APPS.find((app) => app.id === 'silt')!
const daysAfter = (iso: string | undefined, days: number): Date =>
  new Date(Date.parse(iso!) + days * 24 * 60 * 60 * 1000)

test('a tile wears the New pill just after its app first went live', async ({ page, mountApp }) => {
  await page.clock.setFixedTime(daysAfter(silt.deployedAt, 1))
  const console = await mountConsole(mountApp, page)
  await console.verifyTileWearsPill(siltApp, 'New')
})

test('a tile wears the Updated pill after a later deploy', async ({ page, mountApp }) => {
  await page.clock.setFixedTime(daysAfter(silt.updatedAt, 1))
  const console = await mountConsole(mountApp, page)
  await console.verifyTileWearsPill(siltApp, 'Updated')
})

for (const { name, width, height } of SIZES) {
  test(`under reduced motion the console schedules nothing, shows settled previews and repaints them on a theme toggle, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const scheduled = await ConsolePom.countScheduled(page)
    const console = await mountConsole(mountApp, page)

    await console.press('ArrowRight')
    await console.verifyFocused(second!)
    await console.verifyNothingAnimates()
    await console.verifyPreviewsSettledAndPainted()
    await console.verifyThemeToggleRepaints()
    expect(await scheduled()).toEqual({ frames: 0, intervals: 0 })
  })
}

for (const { name, width, height } of SIZES) {
  test(`under reduced motion the row jumps straight to the focused tile without smooth scrolling, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const console = await mountConsole(mountApp, page)

    await console.verifyRowJumpsStraightToFocus('End')
    await console.verifyFocused(last)
  })
}

test('without reduced motion the hero preview loops and the screen crossfades to the next colour', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const console = await mountConsole(mountApp, page)

  await console.verifyHeroPreviewMoves()
  await console.press('ArrowRight')
  await console.verifyScreenCrossfades()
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
