import { APPS, releasedApps, unreleasedApps } from './pages/appRegistry.ts'
import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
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
