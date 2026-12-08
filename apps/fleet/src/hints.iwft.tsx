import type { Page } from '@playwright/test'

import { test } from './testing/iwftTest.tsx'

const HOME = 0
const SMALL = 1

const PHONE = { width: 390, height: 844 }
const TABLET = { width: 1180, height: 820 }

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
})
