import type { Page } from '@playwright/test'

import type { Level } from './game/game.ts'
import { setFamilyCookie } from './testing/familySession.ts'
import {
  FIXTURE_LAUNCH_FROM,
  fixtureDay,
  fixtureSlate,
  useFixtureThemes,
} from './testing/fixtureThemes.ts'
import { test } from './testing/iwftTest.tsx'
import { setTestLevels } from './testing/testLevels.ts'
import { deepSpace } from './themes/deepSpace.ts'
import type { Theme } from './themes/theme.ts'

const CY = { sub: 'child-cy', role: 'child', parentId: 'parent-1', name: 'Cy' } as const
const BO = { sub: 'child-bo', role: 'child', parentId: 'parent-1', name: 'Bo' } as const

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

const token = (theme: Theme, name: `--${string}`) => theme.tokens[name] ?? ''

const SPACE_BACKGROUND = token(deepSpace, '--fleet-background')
const DAY_BACKGROUND = token(fixtureDay, '--fleet-background')
const DAY_PANEL = token(fixtureDay, '--fleet-panel')

async function stopTheClock(page: Page): Promise<void> {
  await page.clock.install()
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000)
}

async function prepare(page: Page): Promise<void> {
  await useFixtureThemes(page)
  await setTestLevels(page, [quickWin, quickWin])
}

test.use({ viewport: { width: 1180, height: 820 } })

test('the picker opens from the journey and shows open themes to choose and locked ones greyed with what opens them', async ({
  mountApp,
  page,
}) => {
  await prepare(page)
  const { root } = await mountApp()
  await root.verifyThemeButtonVisible()
  await root.openThemePicker()
  await root.verifyThemeChoices([
    { name: deepSpace.name, locked: null },
    { name: fixtureDay.name, locked: null },
    { name: fixtureSlate.name, locked: '1' },
    { name: 'wax', locked: 'challenge' },
  ])
  await root.verifyThemeChosen(deepSpace.name)
  await root.verifyLockedThemeCannotBeChosen(fixtureSlate.name)
  await root.verifyLockedOptionDimsPreviewNotMark('wax')
})

test('choosing a theme restyles the journey, the menus, the board and the sounds', async ({
  mountApp,
  page,
}) => {
  await stopTheClock(page)
  await prepare(page)
  const { root } = await mountApp()
  await root.verifyBackground('journey', SPACE_BACKGROUND)

  await root.openThemePicker()
  await root.chooseTheme(fixtureDay.name)
  await root.verifyThemeChosen(fixtureDay.name)
  await root.verifyBackground('journey', DAY_BACKGROUND)
  await root.verifyJourneyLabel(fixtureDay.journeyName)
  await root.verifyMenuToken('picker', '--fleet-panel', DAY_PANEL)
  await root.pressEscape()

  await root.startLevel(1)
  await page.clock.runFor(100)
  await root.verifyBackground('board', DAY_BACKGROUND)
  await root.pause()
  await root.verifyMenuToken('pause', '--fleet-panel', DAY_PANEL)
  await root.resume()

  await root.tapPlanet(0)
  await root.tapSlice(0, 0)
  await root.tapPlanet(1)
  await root.verifyLaunchSoundFrom(FIXTURE_LAUNCH_FROM)
})

test('a locked theme cannot be chosen, and the button is only on the journey', async ({
  mountApp,
  page,
}) => {
  await prepare(page)
  const { root } = await mountApp()
  await root.openThemePicker()
  await root.verifyLockedThemeCannotBeChosen(fixtureSlate.name)
  await root.verifyBackground('journey', SPACE_BACKGROUND)
  await root.pressEscape()

  await root.startLevel(1)
  await root.verifyThemeButtonHidden()
})

test('a theme unlocks when its rule is met', async ({ mountApp, page }) => {
  await stopTheClock(page)
  await prepare(page)
  const { root } = await mountApp()

  await root.startLevel(1)
  await root.tapPlanet(0)
  await root.tapSlice(0, 0)
  await root.tapSlice(0, 1)
  await root.tapPlanet(1)
  await page.clock.runFor(8000)
  await root.verifyOutcome('won')
  await root.tapBackToJourney()

  await root.openThemePicker()
  await root.verifyThemeChoices([
    { name: deepSpace.name, locked: null },
    { name: fixtureDay.name, locked: null },
    { name: fixtureSlate.name, locked: null },
    { name: 'wax', locked: 'challenge' },
  ])
  await root.chooseTheme(fixtureSlate.name)
  await root.verifyThemeChosen(fixtureSlate.name)
})

test('the chosen theme survives a reload and is kept per player', async ({ mountApp, page }) => {
  await setFamilyCookie(page, CY)
  await prepare(page)
  const first = await mountApp()
  await first.root.openThemePicker()
  await first.root.chooseTheme(fixtureDay.name)
  await first.root.verifyBackground('journey', DAY_BACKGROUND)

  await page.reload()
  await prepare(page)
  const cy = await mountApp()
  await cy.root.verifyBackground('journey', DAY_BACKGROUND)
  await cy.root.verifyJourneyLabel(fixtureDay.journeyName)

  await setFamilyCookie(page, BO)
  const reloaded = page.waitForEvent('load')
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await reloaded
  await prepare(page)
  const bo = await mountApp()
  await bo.root.verifyBackground('journey', SPACE_BACKGROUND)

  await setFamilyCookie(page, CY)
  await page.reload()
  await prepare(page)
  const cyAgain = await mountApp()
  await cyAgain.root.verifyBackground('journey', DAY_BACKGROUND)
})

test('an open picker closes on a tap outside it and on Escape, leaving the theme as it was', async ({
  mountApp,
  page,
}) => {
  await prepare(page)
  const { root } = await mountApp()
  await root.openThemePicker()
  await root.tapOutsideThemePicker()
  await root.verifyThemePickerClosed()

  await root.openThemePicker()
  await root.verifyThemeChosen(deepSpace.name)
  await root.pressEscape()
  await root.verifyThemePickerClosed()
  await root.verifyBackground('journey', SPACE_BACKGROUND)
  await root.openThemePicker()
  await root.verifyThemeChosen(deepSpace.name)
})

test('a tap outside that closes the picker does not start the level under it', async ({
  mountApp,
  page,
}) => {
  await prepare(page)
  const { root } = await mountApp()
  await root.openThemePicker()
  await root.tapJourneyStopUnderThemePicker(1)
  await root.verifyThemePickerClosed()
  await root.verifyJourneyShown()
})
