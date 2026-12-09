import { expect } from '@playwright/experimental-ct-react'

import { test } from './testing/iwftTest.tsx'
import { setTestTheme } from './testing/testTheme.ts'

test.use({ viewport: { width: 1180, height: 820 } })

test('the Pencil journey swaps its drawn paper for the paper art once it arrives', async ({
  mountApp,
  page,
}) => {
  let release = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  await page.route('**/paper*.webp', async (route) => {
    await held
    await route.continue()
  })
  await setTestTheme(page, 'pencil')
  const { root } = await mountApp()
  await root.verifyJourneyShown()
  const drawn = await root.journeyBackground()

  release()
  await expect.poll(() => root.journeyBackground()).not.toEqual(drawn)
})

test('the Pencil journey keeps its drawn paper when the paper art fails to load', async ({
  mountApp,
  page,
}) => {
  let fail = () => {}
  const held = new Promise<void>((resolve) => (fail = resolve))
  await page.route('**/paper*.webp', async (route) => {
    await held
    await route.abort()
  })
  await setTestTheme(page, 'pencil')
  const { root } = await mountApp()
  await root.verifyJourneyShown()
  const drawn = await root.journeyBackground()

  const refused = page.waitForEvent('console', (m) => m.text().includes('the paper art'))
  fail()
  await refused
  await root.verifyJourneyShown()
  expect(await root.journeyBackground()).toEqual(drawn)
})
