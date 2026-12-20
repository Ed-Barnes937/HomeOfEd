import { expect } from '@playwright/experimental-ct-react'

import { releasedApps, unreleasedApps } from './pages/appRegistry.ts'
import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { ToyboxPom } from './testing/ToyboxPom.ts'

const SIZES = [
  { name: 'desktop', width: 1440, height: 800 },
  { name: 'phone', width: 390, height: 844 },
]

test('choosing the toy box in the picker swaps it in', async ({ page, mountApp }) => {
  await HomePagePom.givenSavedHome(page, 'polish')
  const { root } = await mountApp()
  await root.verifyHomeIsShown('polish')

  await root.openHomePicker()
  await root.chooseHome('Toy box')

  await root.verifyHomeIsShown('toybox')
  await new ToyboxPom(page).verifyIsShown()
})

for (const { name, width, height } of SIZES) {
  test(`every released app has a link by its name, HEIG is no link, and toys keep clear of the corner, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await HomePagePom.givenSavedHome(page, 'toybox')
    await mountApp()
    const toybox = new ToyboxPom(page)
    await toybox.verifyIsShown()

    for (const app of releasedApps()) await toybox.verifyAppLink(app.name, app.href!)
    for (const app of unreleasedApps()) await toybox.verifyComingSoonIsNotALink(app.name)
    await toybox.verifyToysAndLabelsKeepClear()
  })
}

test('every released app link in the toy box is reachable by keyboard', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.verifyReachableByKeyboard(releasedApps().map((app) => app.name))
})

test('an app added to the registry with no toy of its own gets the fallback toy and a working link', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'toybox')
  await HomePagePom.givenAnotherApp(page, {
    id: 'kite',
    name: 'Kite',
    status: 'LIVE',
    kind: 'idle',
    href: 'https://kite.homeofed.com',
    blurb: 'A kite on a long string.',
  })
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.verifyFallbackToyWithWorkingLink('Kite', 'https://kite.homeofed.com')
})

test('under reduced motion the toy box starts at rest, schedules nothing and repaints on a theme toggle', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  const scheduled = await ToyboxPom.countScheduledMotion(page)
  await mountApp()
  const toybox = new ToyboxPom(page)
  await toybox.verifyIsShown()

  await toybox.verifyAtRest()
  await toybox.verifyThemeToggleRepaints()
  await toybox.verifyAtRest()
  expect(await scheduled()).toBe(0)
})

for (const { name, width, height } of SIZES) {
  test(`the toys tumble out of the box and come to rest at their resting places, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await HomePagePom.givenSavedHome(page, 'toybox')
    await mountApp()
    const toybox = new ToyboxPom(page)

    await toybox.verifyToysStartInTheBox(releasedApps().length)
    await toybox.verifyTumbleEndsAtRest()
  })
}
