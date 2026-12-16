import { expect } from '@playwright/experimental-ct-react'

import { type HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'

async function emptyArena(root: HomePagePom) {
  await root.verifyIsShown()
  await root.clearAll.click()
  await root.clearEverything.click()
  await expect.poll(() => root.motionsNow(root.trayPart('Core'))).toEqual(['wiggle'])
}

async function stillIcon(root: HomePagePom, part: string) {
  await expect.poll(() => root.motionsNow(root.trayPart(part))).toEqual([])
}

test('boing opens on the plain starter, ready, and the first press is Play', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  expect((await root.buildParts()).length).toBeGreaterThan(10)
  await expect(root.control('Play')).not.toHaveAttribute('aria-disabled', 'true')

  await root.press('Play')
  await expect(root.control('Pause')).toBeVisible()
})

test('a side with no core greys Play, and pressing it shakes it, wiggles the core and the bare half, and plays the thud', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await emptyArena(root)
  await root.unlink()
  await root.pressPart('Core')
  await root.tapArena(30, 40)
  await root.pressPart('Core')
  const play = root.control('Play')
  await expect(play).toHaveAttribute('aria-disabled', 'true')
  await expect(play).toHaveCSS('opacity', '0.4')
  await expect(root.bareHalf).toHaveCount(0)
  const since = await root.cueMark()

  await play.click({ force: true })

  await expect.poll(() => root.motionStarts(play, 'shake')).toBe(1)
  await expect.poll(() => root.motionsNow(root.trayPart('Core'))).toEqual(['wiggle'])
  await expect.poll(async () => (await root.bareHalvesShown(since)).length).toBe(1)
  const [half] = await root.bareHalvesShown(since)
  const arena = (await root.arena.boundingBox())!
  expect(half!.x).toBeGreaterThan(arena.x + arena.width * 0.45)
  expect((await root.soundsPlayed()).filter((name) => name === 'noneLeft')).toEqual(['noneLeft'])
  await expect(root.control('Play')).toBeVisible()
})

test('a walled-in core still plays', async ({ mountApp }) => {
  const { root } = await mountApp()
  await emptyArena(root)
  await root.pressPart('Core')
  await root.tapArena(30, 40)
  await root.pressPart('Core')
  await root.pressPart('Wall')
  const corners = [
    { x: 20, y: 30 },
    { x: 40, y: 30 },
    { x: 40, y: 50 },
    { x: 20, y: 50 },
  ]
  for (const [i, from] of corners.entries()) await root.dragArena(from, corners[(i + 1) % 4]!)
  await root.pressPart('Wall')

  await root.press('Play')
  await expect(root.control('Pause')).toBeVisible()
})

test('a side missing a dropper, collector or cannon wiggles that tray part before Play, and Play still runs', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await emptyArena(root)
  await root.pressPart('Core')
  await root.tapArena(30, 40)
  await root.pressPart('Core')
  await root.pressPart('Dropper')
  await root.tapArena(30, 20)
  await root.pressPart('Dropper')
  await root.pressPart('Collector')
  await root.tapArena(30, 60)
  await root.pressPart('Collector')

  await expect.poll(() => root.motionsNow(root.trayPart('Cannon'))).toEqual(['wiggle'])
  await stillIcon(root, 'Dropper')
  await stillIcon(root, 'Collector')
  await stillIcon(root, 'Core')
  await expect(root.control('Play')).not.toHaveAttribute('aria-disabled', 'true')

  await root.press('Play')
  await expect(root.control('Pause')).toBeVisible()
})

test('on an empty arena the core wiggles first, then the dropper once the core is placed', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await emptyArena(root)
  await stillIcon(root, 'Dropper')
  await stillIcon(root, 'Collector')
  await stillIcon(root, 'Cannon')

  await root.pressPart('Core')
  await root.tapArena(30, 40)
  await root.pressPart('Core')

  await stillIcon(root, 'Core')
  await expect.poll(() => root.motionsNow(root.trayPart('Dropper'))).toEqual(['wiggle'])
})

test('the empty-arena hint stops for good once a match has been played', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.press('Play')
  await expect(root.control('Pause')).toBeVisible()
  await root.press('Reset')
  await root.clearAll.click()
  await root.clearEverything.click()

  await stillIcon(root, 'Core')
  await root.reopen()
  await stillIcon(root, 'Core')
})

test('with reduced motion a blocked Play and a hinted part show a cue that does not move', async ({
  mountApp,
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.clearAll.click()
  await root.clearEverything.click()
  const play = root.control('Play')
  await expect(root.trayPart('Core')).toHaveCSS('outline-style', 'dashed')
  await stillIcon(root, 'Core')
  await expect(play).not.toHaveCSS('outline-style', 'solid')
  const since = await root.cueMark()

  await play.click({ force: true })

  await expect.poll(() => root.outlinesSeen(play, since)).toContain('solid')
  await expect
    .poll(async () => (await root.bareHalvesShown(since)).map(({ outline }) => outline))
    .toEqual(['solid', 'solid'])
  await expect(play).not.toHaveCSS('outline-style', 'solid')
  expect(await root.motionStarts(play, 'shake')).toBe(0)
})

test('a refused shelf shows a cue under reduced motion too', async ({ mountApp, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const { root } = await mountApp()
  await root.verifyIsShown()
  for (let made = 0; made < 5; made++) {
    await root.openShelf()
    await root.shelfMap('New map').click()
  }
  await root.openShelf()
  const since = await root.cueMark()
  await root.shelfMap('New map').click()

  await expect.poll(() => root.outlinesSeen(root.shelf, since)).toContain('solid')
})
