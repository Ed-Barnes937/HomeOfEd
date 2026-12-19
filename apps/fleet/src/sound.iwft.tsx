import type { Page } from '@playwright/test'

import type { Level } from './game/game.ts'
import { setFamilyCookie } from './testing/familySession.ts'
import type { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { setTestLevels } from './testing/testLevels.ts'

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

async function stopTheClock(page: Page): Promise<void> {
  await page.clock.install()
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000)
}

async function sendEverything(root: HomePagePom): Promise<void> {
  await root.tapPlanet(0)
  await root.tapSlice(0, 0)
  await root.tapSlice(0, 1)
  await root.tapPlanet(1)
}

test.use({ viewport: { width: 1180, height: 820 } })

test('nothing plays before the first tap, which unlocks the sound once', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await setTestLevels(page, [quickWin])
  const { root } = await mountApp()
  await root.verifySoundUnlocks(0)
  await root.verifySoundsPlayed([])

  await root.startLevel(1)
  await root.verifySoundUnlocks(1)
  await root.tapPlanet(0)
  await root.verifySoundUnlocks(1)
})

test('a send, an arrival and a capture each ask for their own sound', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await setTestLevels(page, [quickWin])
  const { root } = await mountApp()
  await root.startLevel(1)

  await sendEverything(root)
  await root.verifySoundsPlayed(['launch'])

  await page.clock.runFor(8000)
  await root.verifySoundsPlayed(['launch', 'arrival', 'capture'])
})

test('the mute toggle is on the journey and the board, silences play and survives a reload', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await setFamilyCookie(page, { sub: 'child-cy', role: 'child', parentId: 'parent-1', name: 'Cy' })
  await setTestLevels(page, [quickWin])
  const first = await mountApp()
  await first.root.verifyMuted(false)
  await first.root.toggleMute()
  await first.root.verifyMuted(true)

  await first.root.startLevel(1)
  await first.root.verifyMuted(true)
  await sendEverything(first.root)
  await page.clock.runFor(8000)
  await first.root.verifyOutcome('won')
  await first.root.verifySoundsPlayed([])

  await page.reload()
  await setTestLevels(page, [quickWin])
  const second = await mountApp()
  await second.root.verifyMuted(true)
  await second.root.toggleMute()
  await second.root.verifyMuted(false)
  await second.root.startLevel(1)
  await sendEverything(second.root)
  await second.root.verifySoundsPlayed(['launch'])
})
