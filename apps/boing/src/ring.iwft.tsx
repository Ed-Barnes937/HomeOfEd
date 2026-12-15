import { expect } from '@playwright/experimental-ct-react'

import { test } from './testing/iwftTest.tsx'

const LEFT_WALL = { id: 12, x: 18, y: 40 }
const RIGHT_WALL = { id: 11, x: 80, y: 60 }
const LEFT_CANNON = { id: 21, x: 8, y: 25 }
const LEFT_CORE = { id: 22, x: 8, y: 10 }
const MIDDLE_COLLECTOR = { id: 6, x: 66, y: 69 }
const FIRST_PEG = { id: 100, x: 30, y: 12 }
const FIRST_DROPPER = { id: 1, x: 46, y: 3 }
const EMPTY_SPOT = { x: 100, y: 62 }
const ORANGE = 'rgb(242, 140, 40)'
const SHAKE = /shake/
const SETTLE_MS = 300

test('tapping a placed part opens a ring around it that stays open, so three turns are three taps', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await expect(root.ring).toHaveCount(0)

  await root.tapArena(LEFT_WALL.x, LEFT_WALL.y)
  await expect(root.ringButton('Bin')).toBeVisible()
  expect(await root.ringButtonNames()).toEqual([
    'Turn left',
    'Turn right',
    'Longer',
    'Shorter',
    'Stops shots',
    'Bin',
  ])
  await expect(root.ring).toHaveText('')

  await root.pressRing('Turn right', 3)
  await expect.poll(() => root.buildPart(LEFT_WALL.id)).toMatchObject({ turn: 8 })
  await expect(root.ringButton('Bin')).toBeVisible()
  await expect
    .poll(async () => (await root.savedParts()).find((part) => part.id === 12))
    .toMatchObject({
      turn: 8,
    })
})

test('the ring holds only what that part can do, and tapping another part moves the ring to it', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const before = await root.partIds()
  await root.pressPart('Spinner')
  await root.tapArena(EMPTY_SPOT.x, EMPTY_SPOT.y)
  await expect.poll(async () => (await root.partsSince(before)).length).toBe(1)
  await root.pressPart('Spinner')

  const rings: [{ x: number; y: number }, string[]][] = [
    [LEFT_CANNON, ['Turn left', 'Turn right', 'Stops shots', 'Bin']],
    [LEFT_CORE, ['Bin']],
    [MIDDLE_COLLECTOR, ['Longer', 'Shorter', 'Bin']],
    [FIRST_PEG, ['Stops shots', 'Bin']],
    [FIRST_DROPPER, ['Bin']],
    [EMPTY_SPOT, ['Longer', 'Shorter', 'Spins clockwise', 'Bin']],
  ]
  for (const [part, names] of rings) {
    await root.tapArena(part.x, part.y)
    await expect.poll(() => root.ringButtonNames()).toEqual(names)
  }
})

test('tapping anywhere else closes the ring: an empty spot, the page, or the tray', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const before = await root.partIds()

  await root.tapArena(LEFT_WALL.x, LEFT_WALL.y)
  await expect(root.ringButton('Bin')).toBeVisible()
  await root.tapArena(EMPTY_SPOT.x, EMPTY_SPOT.y)
  await expect(root.ring).toHaveCount(0)

  await root.tapArena(LEFT_WALL.x, LEFT_WALL.y)
  await expect(root.ringButton('Bin')).toBeVisible()
  await page.mouse.click(2, 2)
  await expect(root.ring).toHaveCount(0)

  await root.tapArena(LEFT_WALL.x, LEFT_WALL.y)
  await expect(root.ringButton('Bin')).toBeVisible()
  await root.pressPart('Peg')
  await expect(root.ring).toHaveCount(0)
  expect(await root.partsSince(before)).toEqual([])
})

test('turning wraps round a whole circle in 24 steps either way', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  expect(await root.buildPart(RIGHT_WALL.id)).toMatchObject({ turn: 22 })

  await root.tapArena(RIGHT_WALL.x, RIGHT_WALL.y)
  await root.pressRing('Turn right', 2)
  await expect.poll(() => root.buildPart(RIGHT_WALL.id)).toMatchObject({ turn: 0 })
  await root.pressRing('Turn left')
  await expect.poll(() => root.buildPart(RIGHT_WALL.id)).toMatchObject({ turn: 23 })
})

test('longer and shorter go in steps; at the shortest the button shakes and nothing changes', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  expect(await root.buildPart(LEFT_WALL.id)).toMatchObject({ size: 16 })

  await root.tapArena(LEFT_WALL.x, LEFT_WALL.y)
  await root.pressRing('Longer')
  await expect.poll(() => root.buildPart(LEFT_WALL.id)).toMatchObject({ size: 20 })
  await root.pressRing('Shorter', 4)
  await expect.poll(() => root.buildPart(LEFT_WALL.id)).toMatchObject({ size: 4 })
  await expect(root.ringButton('Shorter').locator('span')).toHaveCSS('animation-name', 'none')

  await root.pressRing('Shorter')
  await expect(root.ringButton('Shorter').locator('span')).toHaveCSS('animation-name', SHAKE)
  await page.waitForTimeout(SETTLE_MS)
  expect(await root.buildPart(LEFT_WALL.id)).toMatchObject({ size: 4 })
  await expect
    .poll(async () => (await root.savedParts()).find((part) => part.id === LEFT_WALL.id))
    .toMatchObject({ size: 4 })
})

test('stops shots and spin direction toggle from the ring, and the drawn part changes with them', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const stopsShots = root.ringButton('Stops shots')

  await root.tapArena(LEFT_WALL.x, LEFT_WALL.y)
  await expect(stopsShots).toHaveAttribute('aria-pressed', 'true')
  await root.pressRing('Stops shots')
  await expect(stopsShots).toHaveAttribute('aria-pressed', 'false')
  await expect
    .poll(async () => (await root.snapshot()).parts.find((part) => part.id === LEFT_WALL.id))
    .toMatchObject({ setting: { stopsShots: false } })

  await root.pressPart('Spinner')
  await root.tapArena(EMPTY_SPOT.x, EMPTY_SPOT.y)
  await root.pressPart('Spinner')
  await root.tapArena(EMPTY_SPOT.x, EMPTY_SPOT.y)
  const clockwise = root.ringButton('Spins clockwise')
  await expect(clockwise).toHaveAttribute('aria-pressed', 'true')
  await root.pressRing('Spins clockwise')
  await expect(clockwise).toHaveAttribute('aria-pressed', 'false')
  await expect
    .poll(async () => (await root.snapshot()).parts.find((part) => part.kind === 'spinner'))
    .toMatchObject({ setting: { direction: -1 } })
})

test('the bin removes the part, frees its limit dot and closes the ring', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  expect((await root.limitDots('Core'))[0]).toEqual({ filled: [ORANGE, ORANGE], hollow: 1 })

  await root.tapArena(LEFT_CORE.x, LEFT_CORE.y)
  await root.pressRing('Bin')

  await expect(root.ring).toHaveCount(0)
  await expect.poll(() => root.buildPart(LEFT_CORE.id)).toBeUndefined()
  await expect
    .poll(async () => (await root.limitDots('Core'))[0])
    .toEqual({ filled: [ORANGE, ORANGE, ORANGE], hollow: 0 })
  expect((await root.savedParts()).map((part) => part.id)).not.toContain(LEFT_CORE.id)
})

test('a part at the arena edge still shows its whole ring on screen', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const arena = (await root.arena.boundingBox())!

  for (const part of [LEFT_CANNON, MIDDLE_COLLECTOR, FIRST_DROPPER]) {
    await root.tapArena(part.x, part.y)
    await expect(root.ringButton('Bin')).toBeVisible()
    for (const button of await root.ring.getByRole('button').all()) {
      await expect(button).toBeInViewport({ ratio: 1 })
      const box = (await button.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(arena.x)
      expect(box.y).toBeGreaterThanOrEqual(arena.y)
      expect(box.x + box.width).toBeLessThanOrEqual(arena.x + arena.width)
      expect(box.y + box.height).toBeLessThanOrEqual(arena.y + arena.height)
    }
  }
})

test('during a run the ring closes and a tapped part opens none', async ({ mountApp, page }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.tapArena(LEFT_WALL.x, LEFT_WALL.y)
  await expect(root.ringButton('Bin')).toBeVisible()
  await root.press('Play')
  await expect(root.ring).toHaveCount(0)

  await root.press('Pause')
  await root.tapArena(LEFT_WALL.x, LEFT_WALL.y)
  await page.waitForTimeout(SETTLE_MS)
  await expect(root.ring).toHaveCount(0)

  await root.press('Reset')
  await root.tapArena(LEFT_WALL.x, LEFT_WALL.y)
  await expect(root.ringButton('Bin')).toBeVisible()
})
