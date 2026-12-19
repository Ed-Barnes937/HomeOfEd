import { expect } from '@playwright/experimental-ct-react'

import { APPS, releasedApps, unreleasedApps } from './pages/appRegistry.ts'
import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { READING_PROBE } from './testing/probeToys.ts'
import { SandboxPom } from './testing/SandboxPom.ts'

test('the all toys list holds every app in registry order, each released app with its link and a switch, HEIG with neither', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenSwitchedOff(page, ['fleet'])
  await mountApp()
  const sandbox = new SandboxPom(page)

  await sandbox.verifyAllToysCount(releasedApps().length - 1)
  await sandbox.openAllToys()

  await sandbox.verifyAllToysListsInOrder(APPS.map((app) => app.name))
  for (const app of releasedApps())
    await sandbox.verifyListedWithLinkAndSwitch(app.name, app.href!, app.id !== 'fleet')
  for (const app of unreleasedApps()) await sandbox.verifyListedWithNoLinkAndNoSwitch(app.name)
})

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`switching an app off takes its toy and label off the live stage, keeps it listed with a working link, and switching it on brings it back, with reduced motion ${reducedMotion}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width: 1440, height: 800 })
    await page.emulateMedia({ reducedMotion })
    await HomePagePom.givenSavedHome(page, 'sandbox')
    await SandboxPom.givenProbeToys(page)
    const frames = await SandboxPom.countAnimationFrames(page)
    await mountApp()
    const sandbox = new SandboxPom(page)
    const { name, href, id } = READING_PROBE
    await sandbox.verifyProbeIsDrawn(id, true)

    await sandbox.openAllToys()
    await sandbox.switchToy(name, false)
    await sandbox.verifyAbsent(name)
    await sandbox.verifyProbeIsDrawn(id, false)
    await sandbox.verifyListedWithLinkAndSwitch(name, href!, false)

    await sandbox.switchToy(name, true)
    await sandbox.verifyAppLink(name, href!)
    await sandbox.verifyProbeIsDrawn(id, true)
    if (reducedMotion === 'reduce') expect(await frames()).toBe(0)

    await sandbox.switchToy(name, false)
    await sandbox.followListedLink(name, href!)
  })
}

const MINIMUM_REASON = 'At least 2 toys need to stay out.'

test('the minimum: with 2 released apps on, neither can be switched off, and the list says why', async ({
  page,
  mountApp,
}) => {
  const [first, second, ...rest] = releasedApps()
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenSwitchedOff(
    page,
    rest.map((app) => app.id),
  )
  await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.verifyAllToysCount(2)
  await sandbox.openAllToys()

  for (const app of [first!, second!]) {
    await sandbox.verifyRefusesToSwitchOff(app.name, MINIMUM_REASON)
    await sandbox.verifyAppLink(app.name, app.href!)
  }
  await sandbox.verifyAllToysCount(2)
  await sandbox.switchToy(rest[0]!.name, true)
  await sandbox.verifyAllToysCount(3)
  await sandbox.switchToy(first!.name, false)
  await sandbox.verifyAbsent(first!.name)
})

test('HEIG has no link and no switch, and every released app but 2 can be switched off with HEIG there', async ({
  page,
  mountApp,
}) => {
  const released = releasedApps()
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.openAllToys()

  for (const app of released.slice(2)) await sandbox.switchToy(app.name, false)

  await sandbox.verifyAllToysCount(2)
  for (const app of released.slice(0, 2))
    await sandbox.verifyRefusesToSwitchOff(app.name, MINIMUM_REASON)
  for (const app of unreleasedApps()) {
    await sandbox.verifyListedWithNoLinkAndNoSwitch(app.name)
    await sandbox.verifyComingSoonIsNotALink(app.name)
  }
})

test('the toggles persist: apps switched off stay off when the sandbox mounts again', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'sandbox')
  const { root } = await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.openAllToys()
  await sandbox.switchToy('Fleet', false)
  await sandbox.switchToy('boop', false)

  await root.openHomePicker()
  await root.chooseHome('Cards')
  await root.verifyHomeIsShown('polish')
  await root.openHomePicker()
  await root.chooseHome('Sandbox')
  await root.verifyHomeIsShown('sandbox')

  await sandbox.verifyAbsent('Fleet')
  await sandbox.verifyAbsent('boop')
  await sandbox.verifyAllToysCount(releasedApps().length - 2)
  await sandbox.openAllToys()
  await sandbox.verifyListedWithLinkAndSwitch('Fleet', 'https://fleet.homeofed.com', false)
  await sandbox.verifyListedWithLinkAndSwitch('boop', 'https://boop.homeofed.com', false)
  await sandbox.verifyListedWithLinkAndSwitch('Boids', 'https://boids.homeofed.com', true)
})

test('after switching apps off in the sandbox, the Cards home still shows every app', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'sandbox')
  const { root } = await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.openAllToys()
  await sandbox.switchToy('Fleet', false)
  await sandbox.switchToy('Silt', false)

  await root.openHomePicker()
  await root.chooseHome('Cards')
  await root.verifyHomeIsShown('polish')

  await root.verifyCardCount(APPS.length)
  for (const app of releasedApps()) await root.verifyAppLink(app.name, app.href!)
})
