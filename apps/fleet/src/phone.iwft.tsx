import type { Page } from '@playwright/test'

import { test } from './testing/iwftTest.tsx'

const HOME = 0
const SMALL = 1

const PHONE = { width: 390, height: 844 }
const TABLET = { width: 1180, height: 820 }
const TABLET_PORTRAIT = { width: 820, height: 1180 }

async function stopTheClock(page: Page): Promise<void> {
  await page.clock.install()
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000)
}

test.describe('a phone', () => {
  test.use({ viewport: PHONE, hasTouch: true })

  test('taps select, count up, send and capture', async ({ mountApp, page }) => {
    await stopTheClock(page)
    const { root } = await mountApp()
    await root.startLevel(1)
    root.useTouchTaps()
    await root.verifyPickMode('count-up')

    await root.tapPlanet(HOME)
    await root.verifySelection({ selected: HOME, pick: [0] })
    await root.verifyReadout(10)
    await root.tapPlanet(HOME)
    await root.verifySelection({ selected: HOME, pick: [0, 1] })
    await root.verifyReadout(20)
    await root.tapPlanet(HOME)
    await root.verifySelection({ selected: HOME, pick: [] })
    await root.verifyReadout(null)

    await root.tapPlanet(HOME)
    await root.tapPlanet(SMALL)
    await root.verifySelection({ selected: HOME, pick: [] })
    await root.verifyFleets([{ from: HOME, to: SMALL, owner: 'you', ships: 10 }])
    await page.clock.runFor(3000)
    await root.verifyPlanet(SMALL, { owner: 'you', ships: 5 })
  })

  test('the map is turned, fits with room for the readout, and never scrolls', async ({
    mountApp,
  }) => {
    const { root } = await mountApp()
    await root.startLevel(1)
    await root.verifyMapTurned(true)
    await root.verifyBoardFitsWithoutScrolling()
    await root.tapPlanet(HOME)
    await root.verifyBoardFitsWithoutScrolling()
  })
})

test.describe('the mode follows the window', () => {
  test.use({ viewport: TABLET })

  test('resizing across 600 px switches between toggle and count-up', async ({
    mountApp,
    page,
  }) => {
    const { root } = await mountApp()
    await root.startLevel(1)
    await root.verifyPickMode('toggle')
    await root.verifyMapTurned(false)

    await page.setViewportSize(PHONE)
    await root.verifyPickMode('count-up')
    await root.verifyMapTurned(true)

    await page.setViewportSize({ width: PHONE.height, height: PHONE.width })
    await root.verifyPickMode('count-up')
    await root.verifyMapTurned(false)

    await page.setViewportSize(TABLET)
    await root.verifyPickMode('toggle')
  })
})

test.describe('a tablet in portrait', () => {
  test.use({ viewport: TABLET_PORTRAIT })

  test('keeps toggle picking on a turned map', async ({ mountApp }) => {
    const { root } = await mountApp()
    await root.startLevel(1)
    await root.verifyPickMode('toggle')
    await root.verifyMapTurned(true)

    await root.tapPlanet(HOME)
    await root.verifySelection({ selected: HOME, pick: [] })
    await root.tapSlice(HOME, 1)
    await root.verifySelection({ selected: HOME, pick: [1] })
    await root.tapSlice(HOME, 0)
    await root.verifySelection({ selected: HOME, pick: [0, 1] })
    await root.verifyBoardFitsWithoutScrolling()
  })
})
