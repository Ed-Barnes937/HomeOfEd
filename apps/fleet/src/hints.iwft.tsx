import type { Page } from '@playwright/test'

import type { Level } from './game/game.ts'
import type { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { setTestLevels } from './testing/testLevels.ts'

const HOME = 0
const SMALL = 1

const PHONE = { width: 390, height: 844 }
const TABLET = { width: 1180, height: 820 }

const quickWin: Level = {
  cut: 2,
  readout: 'ships',
  planets: [
    { x: 0.2, y: 0.5, radius: 40, owner: 'you', ships: 30 },
    { x: 0.8, y: 0.5, radius: 24, owner: 'foe', ships: 4 },
  ],
  foe: {
    jitter: 0,
    fewestShips: 1,
    share: 1,
    targeting: 'nearest',
    reinforce: false,
    justEnough: false,
    keepsASlice: false,
    moves: 'every-planet',
    reach: null,
    fullness: 0,
    thinkInterval: 1000,
  },
}

async function winLevelOneOnATablet(root: HomePagePom, page: Page): Promise<void> {
  await root.startLevel(1)
  await root.tapPlanet(HOME)
  await root.tapSlice(HOME, 0)
  await root.tapSlice(HOME, 1)
  await root.tapPlanet(SMALL)
  await page.clock.runFor(8000)
  await root.verifyOutcome('won')
}

async function stopTheClock(page: Page): Promise<void> {
  await page.clock.install()
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000)
}

test.describe('on a tablet', () => {
  test.use({ viewport: TABLET })

  test('level 1 hints select, then pick, then send, then nothing', async ({ mountApp, page }) => {
    await stopTheClock(page)
    const { root } = await mountApp()
    await root.startLevel(1)

    await root.verifyHint('select')
    await root.verifyHintAimedAt(HOME)
    await root.tapPlanet(HOME)
    await root.verifyHint('pick')
    await root.verifyHintAimedAt(HOME)
    await root.tapSlice(HOME, 0)
    await root.verifyHint('send')
    await root.verifyHintAimedAt(SMALL)
    await root.tapPlanet(SMALL)
    await root.verifyHint(null)
  })

  test('the hints do not return on a replay or after a reload', async ({ mountApp, page }) => {
    await stopTheClock(page)
    const first = await mountApp()
    await first.root.startLevel(1)
    await first.root.tapPlanet(HOME)
    await first.root.tapSlice(HOME, 0)
    await first.root.tapPlanet(SMALL)
    await first.root.verifyHint(null)

    await first.root.pause()
    await first.root.tapBackToJourney()
    await first.root.startLevel(1)
    await first.root.verifyHint(null)

    await page.reload()
    const reloaded = await mountApp()
    await reloaded.root.startLevel(1)
    await reloaded.root.verifyHint(null)
  })

  test('a step that is done stays done when the player backs out of it', async ({
    mountApp,
    page,
  }) => {
    await stopTheClock(page)
    const { root } = await mountApp()
    await root.startLevel(1)
    await root.tapPlanet(HOME)
    await root.verifyHint('pick')

    await root.tapEmptySpace()
    await root.verifyHint(null)
    await root.tapPlanet(HOME)
    await root.verifyHint('pick')
  })

  test('the hand glides between spots', async ({ mountApp }) => {
    const { root } = await mountApp()
    await root.startLevel(1)

    await root.verifyHandMoves()
  })

  test('a later level shows no hints once level 1 was played on a tablet', async ({
    mountApp,
    page,
  }) => {
    await stopTheClock(page)
    await setTestLevels(page, [quickWin, quickWin])
    const { root } = await mountApp()
    await winLevelOneOnATablet(root, page)
    await root.tapNextLevel()
    await root.verifyOutcome('playing')
    await root.verifyHint(null)
  })

  test('with reduced motion the hand is still and moves between steps', async ({
    mountApp,
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const { root } = await mountApp()
    await root.startLevel(1)

    await root.verifyHandStill()
    await root.tapPlanet(HOME)
    await root.verifyHint('pick')
    await root.verifyHintAimedAt(HOME)
    await root.verifyHandStill()
  })
})

test.describe('on a phone', () => {
  test.use({ viewport: PHONE, hasTouch: true })

  test('the first level played hints select, count up, send, even after a tablet', async ({
    mountApp,
    page,
  }) => {
    await stopTheClock(page)
    await page.setViewportSize(TABLET)
    const tablet = await mountApp()
    await tablet.root.startLevel(1)
    await tablet.root.tapPlanet(HOME)
    await tablet.root.tapSlice(HOME, 0)
    await tablet.root.tapPlanet(SMALL)
    await tablet.root.verifyHint(null)

    await page.setViewportSize(PHONE)
    await page.reload()
    const { root } = await mountApp()
    root.useTouchTaps()
    await root.startLevel(1)
    await root.verifyHint('select')
    await root.tapPlanet(HOME)
    await root.verifyHint('pick')
    await root.verifyHintAimedAt(HOME)
    await root.tapPlanet(HOME)
    await root.verifyHint('send')
    await root.verifyHintAimedAt(SMALL)
    await root.tapPlanet(SMALL)
    await root.verifyHint(null)
  })

  test('a later level on a phone still teaches count up after level 1 on a tablet', async ({
    mountApp,
    page,
  }) => {
    await stopTheClock(page)
    await setTestLevels(page, [quickWin, quickWin])
    await page.setViewportSize(TABLET)
    const tablet = await mountApp()
    await winLevelOneOnATablet(tablet.root, page)

    await page.setViewportSize(PHONE)
    await page.reload()
    await setTestLevels(page, [quickWin, quickWin])
    const { root } = await mountApp()
    root.useTouchTaps()
    await root.startLevel(2)
    await root.verifyHint('select')
    await root.tapPlanet(HOME)
    await root.verifyHint('pick')
    await root.tapPlanet(HOME)
    await root.verifyHint('send')
    await root.tapPlanet(SMALL)
    await root.verifyHint(null)
  })

  test('a tough level shows no hints where its level still teaches count up', async ({
    mountApp,
    page,
  }) => {
    await stopTheClock(page)
    await setTestLevels(page, [quickWin], [quickWin.foe!])
    await page.setViewportSize(TABLET)
    const tablet = await mountApp()
    await winLevelOneOnATablet(tablet.root, page)

    await page.setViewportSize(PHONE)
    await page.reload()
    await setTestLevels(page, [quickWin], [quickWin.foe!])
    const { root } = await mountApp()
    root.useTouchTaps()
    await root.startLevel(1)
    await root.verifyHint('select')
    await root.pause()
    await root.tapBackToJourney()
    await root.startToughLevel(1)
    await root.verifyOutcome('playing')
    await root.verifyHint(null)
  })
})
