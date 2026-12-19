import type { Page } from '@playwright/test'

import type { Level } from './game/game.ts'
import { level2 } from './game/levels.ts'
import { test } from './testing/iwftTest.tsx'
import { setTestLevels } from './testing/testLevels.ts'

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
  await root.startLevel(1)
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
  await root.startLevel(1)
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
  await root.startLevel(1)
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
  await root.startLevel(1)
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

test('restart on the pause screen starts the level again from the top, running', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  const { root } = await mountApp()
  await root.startLevel(1)
  await root.tapPlanet(HOME)
  await root.tapSlice(HOME, 0)
  await root.tapPlanet(SMALL)
  await page.clock.runFor(3000)
  await root.verifyOwner(SMALL, 'you')

  await root.pause()
  await root.restart()
  await root.verifyPauseScreenHidden()
  await root.verifyOutcome('playing')
  await root.verifyFleets([])
  await root.verifyPlanets([
    { owner: 'you', ships: 20 },
    { owner: 'neutral', ships: 5 },
    { owner: 'neutral', ships: 10 },
    { owner: 'neutral', ships: 18 },
  ])

  await root.tapPlanet(HOME)
  await root.tapSlice(HOME, 0)
  await root.tapPlanet(SMALL)
  await page.clock.runFor(3000)
  await root.verifyOwner(SMALL, 'you')
})

test('hiding the page pauses the game and returning shows the pause screen', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  const { root } = await mountApp()
  await root.startLevel(1)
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

const duelFoe = {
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
} as const

async function playLevel(page: Page, level: Level): Promise<void> {
  await setTestLevels(page, [level])
}

const quickLoss: Level = {
  cut: 2,
  readout: 'ships',
  planets: [
    { x: 0.2, y: 0.5, radius: 40, owner: 'you', ships: 4 },
    { x: 0.8, y: 0.5, radius: 40, owner: 'foe', ships: 40 },
  ],
  foe: { ...duelFoe, thinkInterval: 1 },
}

const quickWin: Level = {
  cut: 2,
  readout: 'ships',
  planets: [
    { x: 0.2, y: 0.5, radius: 40, owner: 'you', ships: 30 },
    { x: 0.8, y: 0.5, radius: 24, owner: 'foe', ships: 4 },
  ],
  foe: { ...duelFoe, thinkInterval: 1000 },
}

test('level 2 starts with the foe on the far side and no result showing', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await playLevel(page, level2)
  const { root } = await mountApp()
  await root.startLevel(1)

  await root.verifyPlanets(level2.planets.map(({ owner, ships }) => ({ owner, ships })))
  await root.verifyLostNotShown()
  await root.verifyWinNotShown()
})

test('a loss shows the result screen and one tap on retry restarts the level', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await playLevel(page, quickLoss)
  const { root } = await mountApp()
  await root.startLevel(1)
  await root.verifyLostNotShown()

  await page.clock.runFor(8000)
  await root.verifyOutcome('lost')
  await root.verifyLostShown()
  await root.verifyWinNotShown()

  await root.tapRetry()
  await root.verifyOutcome('playing')
  await root.verifyLostNotShown()
  await root.verifyPlanets([
    { owner: 'you', ships: 4 },
    { owner: 'foe', ships: 40 },
  ])
  await root.verifyFleets([])
})

test('taking the foe last planet wins against the foe', async ({ mountApp, page }) => {
  await stopTheClock(page)
  await playLevel(page, quickWin)
  const { root } = await mountApp()
  await root.startLevel(1)

  await root.tapPlanet(0)
  await root.tapSlice(0, 0)
  await root.tapSlice(0, 1)
  await root.tapPlanet(1)
  await page.clock.runFor(8000)

  await root.verifyOwner(1, 'you')
  await root.verifyOutcome('won')
  await root.verifyWinShown()
  await root.verifyLostNotShown()
})

test('hiding the page after a win keeps the result screen and shows no pause screen', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await playLevel(page, quickWin)
  const { root } = await mountApp()
  await root.startLevel(1)
  await root.tapPlanet(0)
  await root.tapSlice(0, 0)
  await root.tapSlice(0, 1)
  await root.tapPlanet(1)
  await page.clock.runFor(8000)
  await root.verifyOutcome('won')

  await root.hidePage()
  await root.showPage()
  await root.verifyPauseScreenHidden()
  await root.verifyWinShown()
})
