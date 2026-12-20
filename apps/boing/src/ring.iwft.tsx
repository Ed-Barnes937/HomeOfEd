import { expect } from '@playwright/experimental-ct-react'

import { ARENA } from './engine/index.ts'
import { type Box, type HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'

const WALL_SPOT = { x: 30, y: 62 }
const SPINNER_SPOT = { x: 90, y: 62 }
const DOUBLER_SPOT = { x: 60, y: 64 }
const CORNER_CANNON = { x: 2, y: 2 }
const EMPTY_SPOT = { x: 60, y: 50 }
const MID_SPOT = { x: 60, y: 30 }
const TOP_EDGE_SPOT = { x: 30, y: 1 }
const WALL_HALF_THICKNESS = 0.3
const LEFT_CANNON = { id: 9, x: 10, y: 48 }
const LEFT_CORE = { id: 10, x: 10, y: 21 }
const COLLECTOR = { id: 8, x: 30, y: 32 }
const FIRST_PEG = { id: 2, x: 30, y: 12 }
const FIRST_DROPPER = { id: 1, x: 30, y: 3 }
const DRAWN_PARTS = [
  { at: COLLECTOR, drawn: { left: 18, top: 29.5, right: 42, bottom: 34.5 } },
  { at: LEFT_CANNON, drawn: { left: 8, top: 46, right: 12, bottom: 50 } },
  { at: FIRST_DROPPER, drawn: { left: 28, top: 0.5, right: 32, bottom: 4.5 } },
  { at: DOUBLER_SPOT, drawn: { left: 56, top: 61.5, right: 64, bottom: 66.5 } },
  { at: CORNER_CANNON, drawn: { left: 0, top: 0, right: 4, bottom: 4 } },
]
const ORANGE = 'rgb(242, 140, 40)'
const SETTLE_MS = 300

test('tapping a placed part opens a ring around it that stays open, so three turns are three taps', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.unlink()
  await expect(root.ring).toHaveCount(0)
  const wall = await placed(root, 'Wall', WALL_SPOT)

  await root.tapArena(WALL_SPOT.x, WALL_SPOT.y)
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
  await expect.poll(() => root.buildPart(wall)).toMatchObject({ turn: 3 })
  await expect(root.ringButton('Bin')).toBeVisible()
  await expect
    .poll(async () => (await root.savedParts()).find((part) => part.id === wall))
    .toMatchObject({ turn: 3 })

  await root.reopen()
  expect(await root.buildPart(wall)).toMatchObject({ turn: 3 })
})

test('the ring holds only what that part can do, and tapping another part moves the ring to it', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.unlink()
  await placed(root, 'Spinner', SPINNER_SPOT)

  const rings: [{ x: number; y: number }, string[]][] = [
    [LEFT_CANNON, ['Turn left', 'Turn right', 'Stops shots', 'Bin']],
    [LEFT_CORE, ['Bin']],
    [COLLECTOR, ['Longer', 'Shorter', 'Bin']],
    [FIRST_PEG, ['Stops shots', 'Bin']],
    [FIRST_DROPPER, ['Bin']],
    [SPINNER_SPOT, ['Longer', 'Shorter', 'Spins clockwise', 'Bin']],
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
  await root.unlink()
  await placed(root, 'Wall', WALL_SPOT)
  const before = await root.partIds()

  await root.tapArena(WALL_SPOT.x, WALL_SPOT.y)
  await expect(root.ringButton('Bin')).toBeVisible()
  await root.tapArena(EMPTY_SPOT.x, EMPTY_SPOT.y)
  await expect(root.ring).toHaveCount(0)

  await root.tapArena(WALL_SPOT.x, WALL_SPOT.y)
  await expect(root.ringButton('Bin')).toBeVisible()
  await page.mouse.click(2, 2)
  await expect(root.ring).toHaveCount(0)

  await root.tapArena(WALL_SPOT.x, WALL_SPOT.y)
  await expect(root.ringButton('Bin')).toBeVisible()
  await root.pressPart('Peg')
  await expect(root.ring).toHaveCount(0)
  expect(await root.partsSince(before)).toEqual([])
})

test('turning wraps round a whole circle in 24 steps either way', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.unlink()
  const wall = await placed(root, 'Wall', WALL_SPOT)
  expect(await root.buildPart(wall)).toMatchObject({ turn: 0 })

  await root.tapArena(WALL_SPOT.x, WALL_SPOT.y)
  await root.pressRing('Turn left')
  await expect.poll(() => root.buildPart(wall)).toMatchObject({ turn: 23 })
  await root.pressRing('Turn right')
  await expect.poll(() => root.buildPart(wall)).toMatchObject({ turn: 0 })
  await root.pressRing('Turn right')
  await expect.poll(() => root.buildPart(wall)).toMatchObject({ turn: 1 })
})

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 844, height: 390 },
]) {
  test.describe(`tapping one spot at ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport })

    for (const { where, spot, way, quarter } of [
      { where: 'mid-arena', spot: MID_SPOT, way: 'Turn right', quarter: 6 },
      { where: 'at the top edge', spot: TOP_EDGE_SPOT, way: 'Turn left', quarter: 18 },
    ] as const) {
      test(`six taps on ${way} turn a wall ${where} a quarter round and keep its length`, async ({
        mountApp,
      }) => {
        const { root } = await mountApp()
        await newMap(root)
        const wall = await placed(root, 'Wall', spot)
        const { size } = (await root.buildPart(wall))!

        await root.tapArena(spot.x, spot.y)
        const turn = await root.ringButtonCentre(way)
        await root.tapScreenSpot(turn, 6)

        await expect.poll(() => root.buildPart(wall)).toMatchObject({ turn: quarter, size })
        expect(await root.ringButtonCentre(way)).toEqual(turn)

        const upright = (await root.buildPart(wall))!
        await root.tapArena(EMPTY_SPOT.x, EMPTY_SPOT.y)
        await root.tapArena(upright.x, upright.y)
        await expect(root.ringButton('Bin')).toBeVisible()
        const drawn = await root.onScreen({
          left: upright.x - WALL_HALF_THICKNESS,
          top: upright.y - size / 2,
          right: upright.x + WALL_HALF_THICKNESS,
          bottom: upright.y + size / 2,
        })
        for (const button of await root.ringButtonBoxes())
          expect(overlaps(button, drawn)).toBe(false)
      })
    }

    test('three taps on one spot of Longer lengthen a turned wall three steps', async ({
      mountApp,
    }) => {
      const { root } = await mountApp()
      await newMap(root)
      const wall = await placed(root, 'Wall', MID_SPOT)

      await root.tapArena(MID_SPOT.x, MID_SPOT.y)
      await root.pressRing('Turn right', 3)
      const longer = await root.ringButtonCentre('Longer')
      await root.tapScreenSpot(longer, 3)

      await expect.poll(() => root.buildPart(wall)).toMatchObject({ turn: 3, size: 28 })
    })
  })
}

test('longer and shorter go in steps; at the shortest the button shakes and nothing changes', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.unlink()
  const wall = await placed(root, 'Wall', WALL_SPOT)
  expect(await root.buildPart(wall)).toMatchObject({ size: 16 })

  await root.tapArena(WALL_SPOT.x, WALL_SPOT.y)
  await root.pressRing('Longer')
  await expect.poll(() => root.buildPart(wall)).toMatchObject({ size: 20 })
  await root.pressRing('Shorter', 4)
  await expect.poll(() => root.buildPart(wall)).toMatchObject({ size: 4 })
  expect(await root.motionsNow(root.ringButton('Shorter'))).toEqual([])

  await root.pressRing('Shorter')
  await expect.poll(() => root.motionStarts(root.ringButton('Shorter'), 'shake')).toBe(1)
  await page.waitForTimeout(SETTLE_MS)
  expect(await root.buildPart(wall)).toMatchObject({ size: 4 })
  await expect
    .poll(async () => (await root.savedParts()).find((part) => part.id === wall))
    .toMatchObject({ size: 4 })
})

test('stops shots and spin direction toggle from the ring, and the drawn part changes with them', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.unlink()
  const stopsShots = root.ringButton('Stops shots')
  const wall = await placed(root, 'Wall', WALL_SPOT)

  await root.tapArena(WALL_SPOT.x, WALL_SPOT.y)
  await expect(stopsShots).toHaveAttribute('aria-pressed', 'true')
  await root.pressRing('Stops shots')
  await expect(stopsShots).toHaveAttribute('aria-pressed', 'false')
  await expect
    .poll(async () => (await root.snapshot()).parts.find((part) => part.id === wall))
    .toMatchObject({ setting: { stopsShots: false } })

  await placed(root, 'Spinner', SPINNER_SPOT)
  await root.tapArena(SPINNER_SPOT.x, SPINNER_SPOT.y)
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

  await root.reopen()
  expect(await root.buildPart(LEFT_CORE.id)).toBeUndefined()
})

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
]) {
  test.describe(`at ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport })

    test('a ring sits beside its part, never over it, and wholly inside the arena', async ({
      mountApp,
    }) => {
      const { root } = await mountApp()
      await root.verifyIsShown()
      await root.unlink()
      await placed(root, 'Doubler', DOUBLER_SPOT)
      await placed(root, 'Cannon', CORNER_CANNON)
      const arena = await root.onScreen({
        left: 0,
        top: 0,
        right: ARENA.width,
        bottom: ARENA.height,
      })

      for (const { at, drawn } of DRAWN_PARTS) {
        await root.tapArena(at.x, at.y)
        await expect(root.ringButton('Bin')).toBeVisible()
        const part = await root.onScreen(drawn)
        for (const button of await root.ringButtonBoxes()) {
          expect(overlaps(button, part), `a button over the part at ${at.x},${at.y}`).toBe(false)
          expect(button.left).toBeGreaterThanOrEqual(arena.left)
          expect(button.top).toBeGreaterThanOrEqual(arena.top)
          expect(button.right).toBeLessThanOrEqual(arena.right)
          expect(button.bottom).toBeLessThanOrEqual(arena.bottom)
        }
      }
    })
  })
}

async function newMap(root: HomePagePom): Promise<void> {
  await root.verifyIsShown()
  await root.openShelf()
  await root.shelfMap('New map').click()
  await root.unlink()
}

async function placed(
  root: HomePagePom,
  part: string,
  at: { x: number; y: number },
): Promise<number> {
  const before = await root.partIds()
  await root.pressPart(part)
  await root.tapArena(at.x, at.y)
  await expect.poll(async () => (await root.partsSince(before)).length).toBe(1)
  await root.pressPart(part)
  return (await root.partsSince(before))[0]!.id
}

function overlaps(a: Box, b: Box): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
}

test('during a run the ring closes and a tapped part opens none', async ({ mountApp, page }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.unlink()
  await placed(root, 'Wall', WALL_SPOT)

  await root.tapArena(WALL_SPOT.x, WALL_SPOT.y)
  await expect(root.ringButton('Bin')).toBeVisible()
  await root.press('Play')
  await expect(root.ring).toHaveCount(0)

  await root.press('Pause')
  await root.tapArena(WALL_SPOT.x, WALL_SPOT.y)
  await page.waitForTimeout(SETTLE_MS)
  await expect(root.ring).toHaveCount(0)

  await root.press('Reset')
  await root.tapArena(WALL_SPOT.x, WALL_SPOT.y)
  await expect(root.ringButton('Bin')).toBeVisible()
})
