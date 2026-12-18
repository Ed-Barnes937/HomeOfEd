import { expect } from '@playwright/experimental-ct-react'

import { type MapPart } from './engine/index.ts'
import { type HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'

const WALL_SPOT = { x: 30, y: 62 }
const LEFT_CANNON = { id: 9, x: 10, y: 48 }
const LONE_CORE = { x: 30, y: 40 }
const SETTLE_MS = 300
const JUST_A_SLIDE_PX = 9

test('dragging a placed part moves it, snapped to the grid, and the move is saved', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const before = await root.buildParts()

  await root.pressArena(LEFT_CANNON.x, LEFT_CANNON.y)
  await root.slideTo(20.3, 55.4)
  await expect
    .poll(() => root.ghost())
    .toMatchObject({ refused: false, part: { id: LEFT_CANNON.id, kind: 'cannon', x: 20, y: 55 } })
  expect(await root.buildPart(LEFT_CANNON.id)).toMatchObject({ x: 10, y: 48 })

  await root.lift()
  await expect.poll(() => root.buildPart(LEFT_CANNON.id)).toMatchObject({ x: 20, y: 55 })
  expect(await root.ghost()).toBeNull()
  await expect(root.ring).toHaveCount(0)
  expect((await root.buildParts()).length).toBe(before.length)
  await expect
    .poll(async () => (await root.savedParts()).find((part) => part.id === LEFT_CANNON.id))
    .toMatchObject({ x: 20, y: 55 })
})

test('a drag lifted off the arena leaves the part where it was', async ({ mountApp, page }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.pressArena(LEFT_CANNON.x, LEFT_CANNON.y)
  await root.slideTo(20, 48)
  await expect.poll(() => root.ghost()).toMatchObject({ part: { id: LEFT_CANNON.id } })
  await root.slideTo(-8, 48)
  await expect.poll(() => root.ghost()).toBeNull()
  await root.lift()

  await page.waitForTimeout(SETTLE_MS)
  expect(await root.buildPart(LEFT_CANNON.id)).toMatchObject({ x: 10, y: 48 })
})

test('a part on a full side still moves within its half, but cannot cross to a full half', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.chain.click()
  await root.pressPart('Core')
  for (const spot of [
    { x: 30, y: 40 },
    { x: 30, y: 50 },
    { x: 90, y: 40 },
    { x: 90, y: 50 },
  ]) {
    await root.tapArena(spot.x, spot.y)
  }
  await root.pressPart('Core')
  await expect
    .poll(async () => (await root.limitDots('Core')).map((row) => row.filled))
    .toEqual([[], []])

  const lone = (await root.buildParts()).find(
    (part) => part.kind === 'core' && part.x === LONE_CORE.x && part.y === LONE_CORE.y,
  )!

  await root.dragArena(LONE_CORE, { x: 20, y: 25 })
  await expect.poll(() => root.buildPart(lone.id)).toMatchObject({ x: 20, y: 25 })

  await root.pressArena(20, 25)
  await root.slideTo(100, 25)
  await expect
    .poll(() => root.ghost())
    .toMatchObject({ refused: true, part: { id: lone.id, side: 1 } })
  await root.lift()
  await expect.poll(() => root.motionStarts(root.trayPart('Core'), 'shake')).toBe(1)
  await page.waitForTimeout(SETTLE_MS)
  expect(await root.buildPart(lone.id)).toMatchObject({ x: 20, y: 25 })
})

const OPEN_WALL_RING = async (root: HomePagePom) => {
  const before = await root.buildParts()
  await root.pressPart('Wall')
  await root.tapArena(WALL_SPOT.x, WALL_SPOT.y)
  await changedFrom(root, before)
  await root.pressPart('Wall')
  await root.tapArena(WALL_SPOT.x, WALL_SPOT.y)
  await expect(root.ringButton('Bin')).toBeVisible()
}

const UNDOABLE_EDITS: readonly {
  readonly name: string
  readonly setUp?: (root: HomePagePom) => Promise<void>
  readonly edit: (root: HomePagePom) => Promise<void>
}[] = [
  {
    name: 'a stamp',
    edit: async (root) => {
      await root.pressPart('Wall')
      await root.tapArena(WALL_SPOT.x, WALL_SPOT.y)
    },
  },
  { name: 'a turn', setUp: OPEN_WALL_RING, edit: (root) => root.pressRing('Turn right') },
  { name: 'a longer wall', setUp: OPEN_WALL_RING, edit: (root) => root.pressRing('Longer') },
  { name: 'a shots setting', setUp: OPEN_WALL_RING, edit: (root) => root.pressRing('Stops shots') },
  { name: 'a bin', setUp: OPEN_WALL_RING, edit: (root) => root.pressRing('Bin') },
  { name: 'a move', edit: (root) => root.dragArena(LEFT_CANNON, { x: 20, y: 55 }) },
]

for (const { name, setUp, edit } of UNDOABLE_EDITS) {
  test(`undo takes back ${name}, and the undo is saved`, async ({ mountApp }) => {
    const { root } = await mountApp()
    await root.verifyIsShown()
    await setUp?.(root)
    const before = await root.buildParts()

    await edit(root)
    await changedFrom(root, before)
    await root.undo.click()

    await expect.poll(() => root.buildParts()).toEqual(before)
    await expect.poll(() => root.savedParts()).toEqual(before)
  })
}

test('undo goes back one editor action at a time, and each undo is saved', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const builds = [await root.buildParts()]
  const changed = async () => builds.push(await changedFrom(root, builds.at(-1)!))

  await root.pressPart('Wall')
  await root.tapArena(WALL_SPOT.x, WALL_SPOT.y)
  await changed()
  await root.pressPart('Wall')
  await root.tapArena(WALL_SPOT.x, WALL_SPOT.y)
  await root.pressRing('Turn right')
  await changed()

  for (let at = builds.length - 2; at >= 0; at--) {
    await root.undo.click()
    await expect.poll(() => root.buildParts()).toEqual(builds[at])
    await expect.poll(() => root.savedParts()).toEqual(builds[at])
  }
})

test('with nothing left to undo, undo shakes and nothing changes', async ({ mountApp, page }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const before = await root.buildParts()
  expect(await root.motionsNow(root.undo)).toEqual([])

  await root.undo.click()

  await expect.poll(() => root.motionStarts(root.undo, 'shake')).toBe(1)
  await page.waitForTimeout(SETTLE_MS)
  expect(await root.buildParts()).toEqual(before)
})

test('undo is always on screen, locked during a run, and does not reach back past opening a map', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.dragArena(LEFT_CANNON, { x: 20, y: 55 })
  await expect.poll(() => root.buildPart(LEFT_CANNON.id)).toMatchObject({ x: 20 })

  await root.press('Play')
  await expect(root.undo).toBeVisible()
  await expect(root.undo).toBeDisabled()
  await expect(root.clearAll).toBeDisabled()
  await root.press('Reset')
  await expect(root.undo).toBeEnabled()
  await expect(root.clearAll).toBeEnabled()

  await root.openShelf()
  await root.shelfMap('New map').click()
  await expect.poll(() => root.buildParts()).toEqual([])
  await root.undo.click()
  await expect.poll(() => root.motionStarts(root.undo, 'shake')).toBe(1)
  expect(await root.buildParts()).toEqual([])
})

test('clear-all asks with a tick and a cross; the cross keeps the build, the tick clears it, and undo brings it back', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const before = await root.buildParts()
  await expect(root.clearEverything).toHaveCount(0)

  await root.clearAll.click()
  await expect(root.clearEverything).toBeVisible()
  await expect(root.keepEverything).toBeVisible()
  await root.keepEverything.click()
  await expect(root.clearEverything).toHaveCount(0)
  await expect(root.clearAll).toBeVisible()
  expect(await root.buildParts()).toEqual(before)

  await root.clearAll.click()
  await root.clearEverything.click()
  await expect.poll(() => root.buildParts()).toEqual([])
  await expect.poll(() => root.savedParts()).toEqual([])
  await root.clearAll.click()
  await expect.poll(() => root.motionStarts(root.clearAll, 'shake')).toBe(1)
  await expect(root.clearEverything).toHaveCount(0)

  await root.undo.click()
  await expect.poll(() => root.buildParts()).toEqual(before)
  await expect.poll(() => root.savedParts()).toEqual(before)
})

test('clearing an already empty build leaves nothing new to undo', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.openShelf()
  await root.shelfMap('New map').click()
  await root.pressPart('Peg')
  await root.tapArena(30, 62)
  await expect.poll(async () => (await root.buildParts()).length).toBeGreaterThan(0)

  await root.clearAll.click()
  await root.undo.click()
  await expect.poll(() => root.buildParts()).toEqual([])
  await root.clearEverything.click()

  await root.undo.click()
  await expect.poll(() => root.motionStarts(root.undo, 'shake')).toBe(1)
})

test('a drag onto a part of its own kind is refused: the ghost shows it, the part stays and the tray shakes', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.chain.click()
  await root.pressPart('Peg')
  await root.tapArena(30, 62)
  await root.tapArena(40, 62)
  await root.pressPart('Peg')
  const before = await root.buildParts()

  await root.pressArena(30, 62)
  await root.slideTo(40, 62)
  await expect.poll(() => root.ghost()).toMatchObject({ refused: true })
  await root.lift()

  await expect.poll(() => root.motionStarts(root.trayPart('Peg'), 'shake')).toBe(1)
  await page.waitForTimeout(SETTLE_MS)
  expect(await root.buildParts()).toEqual(before)
})

test('a part numbered 0 in a loaded map stays drawn while a stamp ghost shows', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const zero = { id: 0, kind: 'cannon', x: 20, y: 40, turn: 0, size: 0 }
  const text = JSON.stringify({
    format: 1,
    mode: 'coreDestruction',
    mirrorLink: false,
    parts: [zero],
  })
  await root.openShelf()
  await root.loadFiles([{ name: 'zero.json', text }])
  await root.shelfMap('Map 2').click()
  await expect.poll(() => root.buildParts()).toEqual([zero])
  const left = await root.arenaSignature('Left')

  await root.pressPart('Peg')
  await root.pressArena(90, 40)
  await root.slideTo(100, 50)
  await expect.poll(() => root.ghost()).toMatchObject({ part: { id: 0, kind: 'peg' } })

  expect(await root.arenaSignature('Left')).toBe(left)
  await root.lift()
})

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true })

  test('a finger that slides off a placed part and back to the same spot opens its ring', async ({
    mountApp,
  }) => {
    const { root } = await mountApp()
    await root.verifyIsShown()
    root.useTouchTaps()

    await root.pressArena(LEFT_CANNON.x, LEFT_CANNON.y)
    await root.slideTo(LEFT_CANNON.x + JUST_A_SLIDE_PX / (await root.pxPerStep()), LEFT_CANNON.y)
    await root.slideTo(LEFT_CANNON.x, LEFT_CANNON.y)
    await root.lift()

    await expect(root.ringButton('Bin')).toBeVisible()
    expect(await root.buildPart(LEFT_CANNON.id)).toMatchObject({
      x: LEFT_CANNON.x,
      y: LEFT_CANNON.y,
    })
  })

  test('a finger drags a placed part with it riding above the fingertip, and it lands where it is shown', async ({
    mountApp,
  }) => {
    const { root } = await mountApp()
    await root.verifyIsShown()
    root.useTouchTaps()

    await root.pressArena(LEFT_CANNON.x, LEFT_CANNON.y)
    await root.slideTo(30, 60)
    await expect.poll(() => root.ghost()).toMatchObject({ part: { id: LEFT_CANNON.id, x: 30 } })
    const ghost = (await root.ghost())!
    expect(ghost.part.y).toBeLessThan(60)

    await root.lift()
    await expect
      .poll(() => root.buildPart(LEFT_CANNON.id))
      .toMatchObject({ x: 30, y: ghost.part.y })
  })
})

async function changedFrom(root: HomePagePom, before: MapPart[]): Promise<MapPart[]> {
  await expect.poll(() => root.buildParts()).not.toEqual(before)
  return root.buildParts()
}
