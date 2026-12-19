import { expect } from '@playwright/experimental-ct-react'

import { releasedApps, unreleasedApps } from './pages/appRegistry.ts'
import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { SandboxPom } from './testing/SandboxPom.ts'

const SIZES = [
  { name: 'desktop', width: 1440, height: 800 },
  { name: 'phone', width: 390, height: 844 },
]

for (const { name, width, height } of SIZES) {
  test(`every released app has a visible link by its name and HEIG is no link, on a ${name}`, async ({
    page,
    mountApp,
  }) => {
    await page.setViewportSize({ width, height })
    await HomePagePom.givenSavedHome(page, 'sandbox')
    await mountApp()
    const sandbox = new SandboxPom(page)

    await sandbox.verifyIsShown()
    for (const app of releasedApps()) await sandbox.verifyAppLink(app.name, app.href!)
    for (const app of unreleasedApps()) await sandbox.verifyComingSoonIsNotALink(app.name)
    await sandbox.verifyLabelsKeepClear()
  })
}

test('every released app link in the sandbox is reachable by keyboard', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.verifyIsShown()

  await sandbox.verifyReachableByKeyboard(releasedApps().map((app) => app.name))
})

test('an app added to the registry with no toy of its own gets the fallback toy and a working link', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenAppAddedToRegistry(page, {
    id: 'kite',
    name: 'Kite',
    status: 'LIVE',
    kind: 'idle',
    href: 'https://kite.homeofed.com',
    blurb: 'A kite on a long string.',
  })
  await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.verifyIsShown()

  await sandbox.verifyFallbackToyWithWorkingLink('Kite', 'https://kite.homeofed.com')
})

test('an app switched off in the store is absent from the sandbox', async ({ page, mountApp }) => {
  await HomePagePom.givenSavedHome(page, 'sandbox')
  await SandboxPom.givenSwitchedOff(page, ['fleet'])
  await mountApp()
  const sandbox = new SandboxPom(page)
  await sandbox.verifyIsShown()

  await sandbox.verifyAppLink('boop', 'https://boop.homeofed.com')
  await sandbox.verifyAbsent('Fleet')
})

test('under reduced motion the sandbox asks for no animation frame and repaints on a theme toggle', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  const frames = await SandboxPom.countAnimationFrames(page)
  await mountApp()
  const sandbox = new SandboxPom(page)

  await sandbox.verifyStaticAndPainted()
  await sandbox.verifyThemeToggleRepaints()
  expect(await frames()).toBe(0)
})

test('without reduced motion the sandbox keeps moving on its animation frames', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'sandbox')
  const frames = await SandboxPom.countAnimationFrames(page)
  await mountApp()
  const sandbox = new SandboxPom(page)

  await sandbox.verifyStageMoves()
  expect(await frames()).toBeGreaterThan(0)
})
