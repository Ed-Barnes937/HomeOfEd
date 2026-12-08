import { expect } from '@playwright/experimental-ct-react'

import type { StopState } from './journey/journey.ts'
import { test } from './testing/iwftTest.tsx'
import { setTestTheme } from './testing/testTheme.ts'

test.use({ viewport: { width: 1180, height: 820 } })

test('the journey redraws its planets when the planet art arrives late', async ({
  mountApp,
  page,
}) => {
  let release = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  await page.route('**/planets-sheet*.webp', async (route) => {
    await held
    await route.continue()
  })
  await setTestTheme(page, 'solar-system')
  const { root } = await mountApp()
  await root.verifyJourneyShown()
  await root.verifyJourney(['next', ...Array<StopState>(9).fill('locked')])
  const before = await root.journeyStopColour(1)

  release()
  await expect.poll(() => root.journeyStopColour(1)).not.toEqual(before)
})

test('the board draws its planets from the art once it arrives', async ({ mountApp, page }) => {
  let release = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  await page.route('**/planets-sheet*.webp', async (route) => {
    await held
    await route.continue()
  })
  await setTestTheme(page, 'solar-system')
  const { root } = await mountApp()
  await root.startLevel(1)
  const before = await root.planetColour(1)

  release()
  await expect.poll(() => root.planetColour(1)).not.toEqual(before)
})
