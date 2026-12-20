import { expect } from '@playwright/experimental-ct-react'

import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { ToyboxPom } from './testing/ToyboxPom.ts'
import { ToyboxToysPom } from './testing/ToyboxToysPom.ts'

test('espy is an ink bottle with a blot beside it, two eyes each', async ({ page, mountApp }) => {
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()

  await new ToyboxToysPom(page).verifyBespokeToy('espy', 'eye', 4)
})

test('espy’s eyes look toward the pointer', async ({ page, mountApp }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()
  const toys = new ToyboxToysPom(page)

  await toys.pointAtSideOf('espy', 'left')
  await toys.verifyEyesLook('espy', 'left')
  await toys.pointAtSideOf('espy', 'right')
  await toys.verifyEyesLook('espy', 'right')
})

test('under reduced motion espy’s eyes stay still and nothing is scheduled', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  const scheduled = await ToyboxPom.countScheduledMotion(page)
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()
  const toys = new ToyboxToysPom(page)
  const resting = await toys.gazes('espy')
  expect(resting).toHaveLength(4)

  await toys.pointAtSideOf('espy', 'left')
  await toys.pointAtSideOf('espy', 'right')
  await page.waitForTimeout(300)

  expect(await toys.gazes('espy')).toEqual(resting)
  expect(await scheduled()).toBe(0)
})

test('Boids is a mobile of four hanging birds that sway, and are still under reduced motion', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()
  const toys = new ToyboxToysPom(page)

  await toys.verifyBespokeToy('boids', 'bird', 4)
  expect(await toys.runningArtAnimations('boids')).toBeGreaterThanOrEqual(4)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await toys.hover('boids')
  await toys.hover('espy')
  expect(await toys.runningArtAnimations('boids')).toBe(0)
  expect(await toys.runningArtAnimations('espy')).toBe(0)
})

test('the fridge magnets are three letter magnets that hop when hovered', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()
  const toys = new ToyboxToysPom(page)

  await toys.verifyBespokeToy('fridge', 'magnet', 3)
  await toys.verifyToyReads('fridge', ['B', 'a', 'c'])
  await toys.verifyHoverMoves('fridge')
})

test('word of the day is a desk calendar on today’s date with a sample word, its page lifting when hovered', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.clock.setFixedTime(new Date('2026-03-07T10:00:00'))
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()
  const toys = new ToyboxToysPom(page)

  await toys.verifyBespokeToy('wotd', 'calendar-page', 1)
  await toys.verifyToyReads('wotd', ['MAR', '7', 'susurrus'])
  await toys.verifyHoverMoves('wotd')
})

test('karesansui is a raked sand garden with two stones and a rake that pulls when hovered', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()
  const toys = new ToyboxToysPom(page)

  await toys.verifyBespokeToy('karesansui', 'stone', 2)
  await toys.verifyHoverMoves('karesansui')
})

test('under reduced motion the magnets, the calendar and the garden stay still when hovered', async ({
  page,
  mountApp,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await HomePagePom.givenSavedHome(page, 'toybox')
  await mountApp()
  await new ToyboxPom(page).verifyIsShown()
  const toys = new ToyboxToysPom(page)

  for (const id of ['fridge', 'wotd', 'karesansui']) {
    await toys.hover(id)
    expect(await toys.runningArtAnimations(id)).toBe(0)
  }
})
