import type { Page } from '@playwright/test'

import type { Level, LevelPlanet } from './game/game.ts'
import { generateMap } from './game/mapGenerator.ts'
import type { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { setTestSandboxMap } from './testing/testSandboxMap.ts'
import { setTestLevels } from './testing/testLevels.ts'

const quickWinMap: LevelPlanet[] = [
  { x: 0.2, y: 0.5, radius: 40, owner: 'you', ships: 30 },
  { x: 0.8, y: 0.5, radius: 24, owner: 'foe', ships: 4 },
]

const quickLossMap: LevelPlanet[] = [
  { x: 0.2, y: 0.5, radius: 16, owner: 'you', ships: 1 },
  { x: 0.8, y: 0.5, radius: 40, owner: 'foe', ships: 60 },
]

const lastLevel: Level = {
  cut: 2,
  readout: 'ships',
  planets: quickWinMap,
  foe: {
    thinkInterval: 1000,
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
  },
}

async function stopTheClock(page: Page): Promise<void> {
  await page.clock.install()
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000)
}

async function winQuickly(root: HomePagePom, page: Page): Promise<void> {
  await root.tapPlanet(0)
  await root.tapSlice(0, 0)
  await root.tapSlice(0, 1)
  await root.tapPlanet(1)
  await page.clock.runFor(8000)
  await root.verifyOutcome('won')
}

async function loseQuickly(root: HomePagePom, page: Page): Promise<void> {
  await page.clock.runFor(20000)
  await root.verifyOutcome('lost')
}

async function openSandboxAfterTheLastLevel(root: HomePagePom, page: Page): Promise<void> {
  await root.startLevel(1)
  await winQuickly(root, page)
  await root.tapBackToJourney()
  await root.tapSandboxStop()
  await root.verifySandboxShown()
}

async function backToTheSandbox(root: HomePagePom): Promise<void> {
  await root.tapBackToJourney()
  await root.tapSandboxStop()
  await root.verifySandboxShown()
}

test.use({ viewport: { width: 1180, height: 820 } })

test('the sandbox is locked until the last level is won, then opens from the journey', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await setTestLevels(page, [lastLevel])
  const { root } = await mountApp()

  await root.tapSandboxStop()
  await root.verifyJourneyShown()
  await root.verifySandboxHidden()

  await openSandboxAfterTheLastLevel(root, page)
  await root.tapBackToJourney()
  await root.verifyJourneyShown()
  await root.verifySandboxHidden()
})

test('the chosen settings apply to the game on a generated map and are remembered', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await setTestLevels(page, [lastLevel])
  const first = await mountApp()
  await openSandboxAfterTheLastLevel(first.root, page)

  const chosen = { cut: 3, readout: 'fraction', foe: 'gentle', size: 'small' } as const
  await first.root.chooseSandboxSettings(chosen)
  await first.root.verifySandboxSettings(chosen)
  await first.root.playSandbox()

  await first.root.verifyBoardShown()
  await first.root.verifyPlanets(
    generateMap('small', 1).map(({ owner, ships }) => ({ owner, ships })),
  )
  await first.root.tapPlanet(0)
  await first.root.tapSlice(0, 0)
  await first.root.verifyReadoutShows({
    ships: 7,
    fraction: { numerator: 1, denominator: 3 },
    percent: null,
  })

  await page.reload()
  await setTestLevels(page, [lastLevel])
  const again = await mountApp()
  await again.root.tapSandboxStop()
  await again.root.verifySandboxShown()
  await again.root.verifySandboxSettings(chosen)
})

test('the streak counts toughest-foe wins, resets on a loss or a quit, and ignores weaker foes', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await setTestLevels(page, [lastLevel])
  const { root } = await mountApp()
  await openSandboxAfterTheLastLevel(root, page)
  await root.chooseSandboxSettings({ cut: 2, foe: 'toughest' })
  await root.verifyStreak(0)

  await setTestSandboxMap(page, quickWinMap)
  await root.playSandbox()
  await winQuickly(root, page)
  await backToTheSandbox(root)
  await root.verifyStreak(1)

  await root.chooseSandboxSettings({ foe: 'gentle' })
  await root.playSandbox()
  await winQuickly(root, page)
  await backToTheSandbox(root)
  await setTestSandboxMap(page, quickLossMap)
  await root.playSandbox()
  await loseQuickly(root, page)
  await backToTheSandbox(root)
  await root.verifyStreak(1)

  await root.chooseSandboxSettings({ foe: 'toughest' })
  await root.playSandbox()
  await loseQuickly(root, page)
  await backToTheSandbox(root)
  await root.verifyStreak(0)

  await setTestSandboxMap(page, quickWinMap)
  await root.playSandbox()
  await winQuickly(root, page)
  await backToTheSandbox(root)
  await root.verifyStreak(1)
  await root.playSandbox()
  await root.pause()
  await backToTheSandbox(root)
  await root.verifyStreak(0)
})

test('a restart from the pause screen counts as a quit against the toughest foe, then plays a new game', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await setTestLevels(page, [lastLevel])
  const { root } = await mountApp()
  await openSandboxAfterTheLastLevel(root, page)
  await root.chooseSandboxSettings({ cut: 2, foe: 'toughest' })
  await setTestSandboxMap(page, quickWinMap)
  await root.playSandbox()
  await winQuickly(root, page)
  await root.tapNextLevel()

  await root.pause()
  await root.restart()
  await root.verifyPauseScreenHidden()
  await winQuickly(root, page)
  await backToTheSandbox(root)
  await root.verifyStreak(1)
})

test('three toughest-foe wins in a row record the challenge as met, and it stays met', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await setTestLevels(page, [lastLevel])
  const first = await mountApp()
  await openSandboxAfterTheLastLevel(first.root, page)
  await first.root.chooseSandboxSettings({ cut: 2, foe: 'toughest' })
  await first.root.verifyChallengeMet(false)

  await setTestSandboxMap(page, quickWinMap)
  await first.root.playSandbox()
  await winQuickly(first.root, page)
  await first.root.tapNextLevel()
  await winQuickly(first.root, page)
  await first.root.tapNextLevel()
  await winQuickly(first.root, page)
  await backToTheSandbox(first.root)
  await first.root.verifyStreak(3)
  await first.root.verifyChallengeMet(true)

  await page.reload()
  await setTestLevels(page, [lastLevel])
  const again = await mountApp()
  await again.root.tapSandboxStop()
  await again.root.verifyStreak(3)
  await again.root.verifyChallengeMet(true)
})
