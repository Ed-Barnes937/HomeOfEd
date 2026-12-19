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
