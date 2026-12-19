import type { Page } from '@playwright/test'

import type { Level } from './game/game.ts'
import type { StopState } from './journey/journey.ts'
import { level1, level2 } from './game/levels.ts'
import { setFamilyCookie } from './testing/familySession.ts'
import type { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { setTestLevels } from './testing/testLevels.ts'

const CY = { sub: 'child-cy', role: 'child', parentId: 'parent-1', name: 'Cy' } as const
const BO = { sub: 'child-bo', role: 'child', parentId: 'parent-1', name: 'Bo' } as const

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

const quickWin: Level = {
  cut: 2,
  readout: 'ships',
  planets: [
    { x: 0.2, y: 0.5, radius: 40, owner: 'you', ships: 30 },
    { x: 0.8, y: 0.5, radius: 24, owner: 'foe', ships: 4 },
  ],
  foe: { ...duelFoe, thinkInterval: 1000 },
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

const quickToughFoe = { ...duelFoe, thinkInterval: 1 }

async function stopTheClock(page: Page): Promise<void> {
  await page.clock.install()
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000)
}

async function winQuickly(root: HomePagePom, page: Page, wait = 8000): Promise<void> {
  await root.tapPlanet(0)
  await root.tapSlice(0, 0)
  await root.tapSlice(0, 1)
  await root.tapPlanet(1)
  await page.clock.runFor(wait)
  await root.verifyOutcome('won')
}

test.use({ viewport: { width: 1180, height: 820 } })

test('a fresh player opens on the journey with level 1 of 9 open and the rest locked', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyJourneyShown()
  await root.verifyJourney(['next', ...Array<StopState>(8).fill('locked'), 'locked'])

  await root.tapJourneyStop(2)
  await root.tapSandboxStop()
  await root.verifyJourneyShown()

  await root.startLevel(1)
  await root.verifyPlanets(level1.planets.map(({ owner, ships }) => ({ owner, ships })))
})

test('winning a level lights it and unlocks the next, and a finished level can be replayed', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await setTestLevels(page, [quickWin, quickWin])
  const { root } = await mountApp()

  await root.startLevel(1)
  await winQuickly(root, page)
  await root.tapBackToJourney()
  await root.verifyJourney(['done', 'next', 'locked'])

  await root.startLevel(1)
  await root.verifyOutcome('playing')
  await winQuickly(root, page)
  await root.tapBackToJourney()
  await root.verifyJourney(['done', 'next', 'locked'])
})

test('leaving a level from the pause screen goes to the journey and records nothing', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await setTestLevels(page, [quickWin, quickWin])
  const { root } = await mountApp()

  await root.startLevel(1)
  await root.pause()
  await root.verifyPauseScreenShown()
  await root.tapBackToJourney()
  await root.verifyJourney(['next', 'locked', 'locked'])
})

test('the result screen goes to the next level, retries, or goes back to the journey', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await setTestLevels(page, [quickWin, quickLoss])
  const { root } = await mountApp()

  await root.startLevel(1)
  await winQuickly(root, page)
  await root.verifyWinShown()
  await root.tapNextLevel()
  await root.verifyOutcome('playing')
  await root.verifyPlanets(quickLoss.planets.map(({ owner, ships }) => ({ owner, ships })))

  await page.clock.runFor(8000)
  await root.verifyOutcome('lost')
  await root.verifyLostShown()
  await root.tapRetry()
  await root.verifyOutcome('playing')
  await root.verifyPlanets(quickLoss.planets.map(({ owner, ships }) => ({ owner, ships })))

  await page.clock.runFor(8000)
  await root.verifyOutcome('lost')
  await root.tapBackToJourney()
  await root.verifyJourneyShown()
  await root.verifyJourney(['done', 'next', 'locked'])
})

test('winning the last level offers only the way back to the journey, where the sandbox stop opens', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await setTestLevels(page, [quickWin])
  const { root } = await mountApp()

  await root.startLevel(1)
  await winQuickly(root, page)
  await root.verifyWinShown()
  await root.verifyNoNextLevel()
  await root.tapBackToJourney()
  await root.verifyJourney(['done', 'next'])
})

test('progress survives a reload, is kept per player, and follows a player change', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await setFamilyCookie(page, CY)
  await setTestLevels(page, [quickWin, quickWin])
  const first = await mountApp()
  await first.root.startLevel(1)
  await winQuickly(first.root, page)

  await page.reload()
  await setTestLevels(page, [quickWin, quickWin])
  const cy = await mountApp()
  await cy.root.verifyJourney(['done', 'next', 'locked'])

  await setFamilyCookie(page, BO)
  const reloaded = page.waitForEvent('load')
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await reloaded
  await setTestLevels(page, [quickWin, quickWin])
  const bo = await mountApp()
  await bo.root.verifyJourney(['next', 'locked', 'locked'])

  await setFamilyCookie(page, CY)
  await page.reload()
  await setTestLevels(page, [quickWin, quickWin])
  const cyAgain = await mountApp()
  await cyAgain.root.verifyJourney(['done', 'next', 'locked'])
})

test('with storage refused, the game still plays from the journey', async ({ mountApp, page }) => {
  await page.reload()
  await page.evaluate(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('storage refused', 'SecurityError')
      },
    })
  })
  await stopTheClock(page)
  await setTestLevels(page, [quickWin, level2])
  const { root } = await mountApp()
  await root.verifyJourney(['next', 'locked', 'locked'])

  await root.startLevel(1)
  await winQuickly(root, page)
  await root.tapBackToJourney()
  await root.verifyJourney(['done', 'next', 'locked'])
  await root.startLevel(2)
  await root.verifyPlanets(level2.planets.map(({ owner, ships }) => ({ owner, ships })))
  await root.verifyOutcome('playing')
})

test('finishing a level opens its tough level, and winning that lights its tough stop for good', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await setTestLevels(page, [quickWin, quickWin], [quickToughFoe, null])
  const { root } = await mountApp()
  await root.verifyToughStops(['locked', undefined])
  await root.tapToughStop(1)
  await root.verifyJourneyShown()

  await root.startLevel(1)
  await winQuickly(root, page)
  await root.tapBackToJourney()
  await root.verifyToughStops(['open', undefined])

  await root.startToughLevel(1)
  await root.verifyPlanets(quickWin.planets.map(({ owner, ships }) => ({ owner, ships })))
  await page.clock.runFor(1500)
  await root.verifyFleets([{ from: 1, to: 0, owner: 'foe', ships: 5 }])
  await winQuickly(root, page, 12000)
  await root.verifyWinShown()
  await root.verifyNoNextLevel()
  await root.tapBackToJourney()
  await root.verifyJourney(['done', 'next', 'locked'])
  await root.verifyToughStops(['done', undefined])

  await page.reload()
  await setTestLevels(page, [quickWin, quickWin], [quickToughFoe, null])
  const reloaded = await mountApp()
  await reloaded.root.verifyToughStops(['done', undefined])
})
