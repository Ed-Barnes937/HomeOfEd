import type { Page } from '@playwright/test'

import { test } from './testing/iwftTest.tsx'

const HOME = 0
const SMALL = 1
const MIDDLE = 2
const LARGE = 3

async function stopTheClock(page: Page): Promise<void> {
  await page.clock.install()
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000)
}

test.use({ viewport: { width: 1180, height: 820 } })

test('real taps select a planet, pick a slice, send it and capture a neutral', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  const { root } = await mountApp()
  await root.verifyPlanets([
    { owner: 'you', ships: 20 },
    { owner: 'neutral', ships: 5 },
    { owner: 'neutral', ships: 10 },
    { owner: 'neutral', ships: 18 },
  ])

  await root.tapPlanet(HOME)
  await root.verifySelection({ selected: HOME, pick: [] })
  await root.verifyReadout(null)

  await root.tapSlice(HOME, 0)
  await root.verifySelection({ selected: HOME, pick: [0] })
  await root.verifyReadout(10)
  await root.tapSlice(HOME, 1)
  await root.verifySelection({ selected: HOME, pick: [0, 1] })
  await root.verifyReadout(20)
  await root.tapSlice(HOME, 1)
  await root.verifyReadout(10)

  await root.tapPlanet(SMALL)
  await root.verifySelection({ selected: HOME, pick: [] })
  await root.verifyPlanet(HOME, { owner: 'you', ships: 10 })
  await root.verifyFleets([{ from: HOME, to: SMALL, owner: 'you', ships: 10 }])

  await page.clock.runFor(3000)
  await root.verifyFleets([])
  await root.verifyPlanet(SMALL, { owner: 'you', ships: 5 })
})

test('an empty pick switches to another of your planets, a pick reinforces it, and empty space deselects', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  const { root } = await mountApp()
  await root.tapPlanet(HOME)
  await root.tapSlice(HOME, 0)
  await root.tapPlanet(SMALL)
  await page.clock.runFor(3000)
  await root.verifyPlanet(SMALL, { owner: 'you', ships: 5 })
  await root.verifySelection({ selected: HOME, pick: [] })

  await root.tapPlanet(SMALL)
  await root.verifySelection({ selected: SMALL, pick: [] })

  await root.tapSlice(SMALL, 0)
  await root.tapSlice(SMALL, 1)
  await root.verifyReadout(5)
  await root.tapPlanet(HOME)
  await root.verifySelection({ selected: SMALL, pick: [] })
  await root.verifyPlanet(SMALL, { owner: 'you', ships: 0 })
  await root.verifyFleets([{ from: SMALL, to: HOME, owner: 'you', ships: 5 }])

  await root.tapEmptySpace()
  await root.verifySelection({ selected: null, pick: [] })
  await root.verifyReadout(null)
})

test('level 1 played to a win shows the win state', async ({ mountApp, page }) => {
  await stopTheClock(page)
  const { root } = await mountApp()
  await root.verifyWinNotShown()

  await root.tapPlanet(HOME)
  await root.tapSlice(HOME, 0)
  await root.tapPlanet(SMALL)
  await page.clock.runFor(8000)
  await root.verifyOwner(SMALL, 'you')

  await root.tapSlice(HOME, 0)
  await root.tapSlice(HOME, 1)
  await root.tapPlanet(MIDDLE)
  await page.clock.runFor(12000)
  await root.verifyOwner(MIDDLE, 'you')
  await root.verifyOutcome('playing')
  await root.verifyWinNotShown()

  await root.tapSlice(HOME, 0)
  await root.tapSlice(HOME, 1)
  await root.tapPlanet(LARGE)
  await page.clock.runFor(6000)
  await root.verifyOwner(LARGE, 'you')
  await root.verifyOutcome('won')
  await root.verifyWinShown()
  await root.verifySelection({ selected: null, pick: [] })
})

test('the pause button freezes growth and fleets, and resume carries on', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  const { root } = await mountApp()
  await root.tapPlanet(HOME)
  await root.tapSlice(HOME, 0)
  await root.tapPlanet(SMALL)
  await page.clock.runFor(1000)

  await root.pause()
  await root.verifyPauseScreenShown()
  const frozen = await root.snapshot()
  await page.clock.runFor(5000)
  await root.verifyBoardIs(frozen)

  await root.resume()
  await root.verifyPauseScreenHidden()
  await page.clock.runFor(3000)
  await root.verifyFleets([])
  await root.verifyOwner(SMALL, 'you')
})

test('hiding the page pauses the game and returning shows the pause screen', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  const { root } = await mountApp()
  await root.tapPlanet(HOME)
  await root.tapSlice(HOME, 0)
  await root.tapPlanet(SMALL)
  await page.clock.runFor(1000)

  await root.hidePage()
  await root.showPage()
  await root.verifyPauseScreenShown()
  const frozen = await root.snapshot()
  await page.clock.runFor(5000)
  await root.verifyBoardIs(frozen)

  await root.resume()
  await page.clock.runFor(3000)
  await root.verifyOwner(SMALL, 'you')
})
