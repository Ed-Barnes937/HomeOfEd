import type { MountApp } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'
import type { Page } from '@playwright/test'

import type { Level, ReadoutForm } from './game/game.ts'
import type { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { setTestLevels } from './testing/testLevels.ts'

const HOME = 0

function eighths(readout: ReadoutForm, ships: number): Level {
  return {
    cut: 8,
    readout,
    planets: [
      { x: 0.3, y: 0.5, radius: 16, owner: 'you', ships },
      { x: 0.7, y: 0.5, radius: 24, owner: 'neutral', ships: 50 },
    ],
  }
}

async function selectedEighths(
  page: Page,
  mountApp: MountApp<HomePagePom>,
  readout: ReadoutForm,
  ships: number,
) {
  await page.clock.install()
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000)
  await setTestLevels(page, [eighths(readout, ships)])
  const { root } = await mountApp()
  await root.startLevel(1)
  await root.tapPlanet(HOME)
  return root
}

test('shift+click picks the whole planet, ctrl or cmd+click picks half, and a click sends it', async ({
  mountApp,
  page,
}) => {
  const root = await selectedEighths(page, mountApp, 'ships', 20)
  await root.tapEmptySpace()

  await root.clickPlanetHolding('Shift', HOME)
  await root.verifySelection({ selected: HOME, pick: [0, 1, 2, 3, 4, 5, 6, 7] })
  await root.clickPlanetHolding('Control', HOME)
  await root.verifySelection({ selected: HOME, pick: [0, 1, 2, 3] })
  await root.clickPlanetHolding('Shift', HOME)
  await root.clickPlanetHolding('Meta', HOME)
  await root.verifySelection({ selected: HOME, pick: [0, 1, 2, 3] })

  await root.tapPlanet(1)
  await root.verifyFleets([{ from: HOME, to: 1, owner: 'you', ships: 10 }])
})

test('a ctrl+click that asks for the context menu does not open it', async ({ mountApp, page }) => {
  const root = await selectedEighths(page, mountApp, 'ships', 20)
  const menusPrevented = await root.watchContextMenu()
  await root.openContextMenuHolding('Control', HOME)
  await root.verifySelection({ selected: HOME, pick: [0, 1, 2, 3] })
  await root.openContextMenuHolding(null, HOME)
  expect(await menusPrevented()).toEqual([true, false])
})

test.use({ viewport: { width: 1180, height: 820 } })

test('eighths on the smallest planet: the ships form shows the ship count only', async ({
  mountApp,
  page,
}) => {
  const root = await selectedEighths(page, mountApp, 'ships', 20)
  await root.tapSlice(HOME, 0)
  await root.tapSlice(HOME, 3)
  await root.tapSlice(HOME, 5)
  await root.verifySelection({ selected: HOME, pick: [0, 3, 5] })
  await root.verifyReadoutShows({ ships: 8, fraction: null, percent: null })
})

test('the fraction form shows k/n unsimplified beside the ships', async ({ mountApp, page }) => {
  const root = await selectedEighths(page, mountApp, 'fraction', 20)
  for (const slice of [0, 1, 2, 3]) await root.tapSlice(HOME, slice)
  await root.verifyReadoutShows({
    ships: 10,
    fraction: { numerator: 4, denominator: 8 },
    percent: null,
  })
})

test('the percent form adds the whole-number percent', async ({ mountApp, page }) => {
  const root = await selectedEighths(page, mountApp, 'percent', 20)
  for (const slice of [0, 1, 2]) await root.tapSlice(HOME, slice)
  await root.verifyReadoutShows({
    ships: 8,
    fraction: { numerator: 3, denominator: 8 },
    percent: 38,
  })
})

test('a pick worth no ships does not send, and the readout shakes', async ({ mountApp, page }) => {
  const root = await selectedEighths(page, mountApp, 'percent', 3)
  await root.tapSlice(HOME, 0)
  await root.verifyReadoutShows({
    ships: 0,
    fraction: { numerator: 1, denominator: 8 },
    percent: 13,
  })
  await root.verifyRefusalSign(null)
  await root.tapPlanet(1)
  await root.verifyFleets([])
  await root.verifyPlanet(HOME, { owner: 'you', ships: 3 })
  await root.verifyRefusalSign('shake')
  await page.clock.runFor(600)
  await root.verifyRefusalSign(null)
})

test('with reduced motion the refused send flashes its colour instead of shaking', async ({
  mountApp,
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const root = await selectedEighths(page, mountApp, 'ships', 3)
  await root.tapSlice(HOME, 0)
  await root.tapPlanet(1)
  await root.verifyFleets([])
  await root.verifyRefusalSign('flash')
})
