import { expect } from '@playwright/experimental-ct-react'

import { test } from './testing/iwftTest.tsx'

const ORANGE = 'rgb(242, 140, 40)'
const TEAL = 'rgb(31, 169, 156)'
const SETTLE_MS = 300
const FINGERTIP_PX = 40

const TRAY = [
  'Dropper',
  'Collector',
  'Doubler',
  'Cannon',
  'Block',
  'Core',
  'Peg',
  'Wall',
  'Spinner',
  'Bumper',
]

test('the tray down the left shows all ten parts as pictures in two columns, with no scrolling', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await expect(root.tray.getByRole('button')).toHaveCount(TRAY.length)
  const names = await root.tray
    .getByRole('button')
    .evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label')))
  expect(names).toEqual(TRAY)

  const arena = (await root.arena.boundingBox())!
  const columns = new Set<number>()
  for (const name of TRAY) {
    const part = root.trayPart(name)
    await expect(part).toBeInViewport({ ratio: 1 })
    await expect(part).toHaveText('')
    await expect(part.locator('img')).toBeAttached()
    const box = (await part.boundingBox())!
    expect(box.x + box.width).toBeLessThanOrEqual(arena.x)
    columns.add(Math.round(box.x))
  }
  expect(columns.size).toBe(2)
})

test('tapping a tray part arms it and it wiggles; tapping it again puts it down', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const peg = root.trayPart('Peg')
  const wall = root.trayPart('Wall')

  await root.pressPart('Peg')
  await expect(peg).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => root.motionsNow(peg)).toEqual(['wiggle'])

  await root.pressPart('Wall')
  await expect(wall).toHaveAttribute('aria-pressed', 'true')
  await expect(peg).toHaveAttribute('aria-pressed', 'false')
  await expect.poll(() => root.motionsNow(peg)).toEqual([])

  await root.pressPart('Wall')
  await expect(wall).toHaveAttribute('aria-pressed', 'false')
  await expect.poll(() => root.motionsNow(wall)).toEqual([])
})

test('with reduced motion an armed part is still armed but does not wiggle', async ({
  mountApp,
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const { root } = await mountApp()
  await root.verifyIsShown()

  await root.pressPart('Peg')
  await expect(root.trayPart('Peg')).toHaveAttribute('aria-pressed', 'true')
  expect(await root.motionStarts(root.trayPart('Peg'), 'wiggle')).toBe(0)
  expect(await root.motionsNow(root.trayPart('Peg'))).toEqual([])
})

test('an armed part stamps on every tap of the arena, snapped to the grid, blocks to a coarser one', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.unlink()
  const before = await root.partIds()

  await root.tapArena(21.2, 61.3)
  await page.waitForTimeout(SETTLE_MS)
  expect(await root.partsSince(before)).toEqual([])

  await root.pressPart('Peg')
  await root.tapArena(21.2, 61.3)
  await root.tapArena(24.8, 50.2)
  await expect
    .poll(() => root.partsSince(before))
    .toMatchObject([
      { kind: 'peg', x: 21, y: 61 },
      { kind: 'peg', x: 25, y: 50 },
    ])
  await expect(root.trayPart('Peg')).toHaveAttribute('aria-pressed', 'true')

  await root.pressPart('Block')
  await root.tapArena(21.2, 61.3)
  await expect
    .poll(async () => (await root.partsSince(before)).filter((part) => part.kind === 'block'))
    .toMatchObject([{ kind: 'block', x: 22, y: 62 }])
})

test('limits show as dots, one row per side in its colour; a stamp uses up a dot of the half it lands in', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.unlink()

  expect(await root.limitDots('Peg')).toEqual([])
  expect(await root.limitDots('Core')).toEqual([
    { filled: [ORANGE, ORANGE], hollow: 1 },
    { filled: [TEAL, TEAL], hollow: 1 },
  ])

  await root.pressPart('Core')
  await root.tapArena(30, 40)
  await expect
    .poll(() => root.limitDots('Core'))
    .toEqual([
      { filled: [ORANGE], hollow: 2 },
      { filled: [TEAL, TEAL], hollow: 1 },
    ])

  await root.tapArena(90, 40)
  await expect
    .poll(() => root.limitDots('Core'))
    .toEqual([
      { filled: [ORANGE], hollow: 2 },
      { filled: [TEAL], hollow: 2 },
    ])
})

test('with none left for a side the tray picture shakes and nothing is placed there', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.unlink()
  const core = root.trayPart('Core')

  await root.pressPart('Core')
  await root.tapArena(30, 40)
  await root.tapArena(30, 50)
  await expect
    .poll(async () => (await root.limitDots('Core'))[0])
    .toEqual({ filled: [], hollow: 3 })
  const full = await root.partIds()

  await root.tapArena(30, 60)
  await expect.poll(() => root.motionStarts(core, 'shake')).toBe(1)
  await page.waitForTimeout(SETTLE_MS)
  expect(await root.partsSince(full)).toEqual([])

  await root.tapArena(90, 60)
  await expect.poll(() => root.partsSince(full)).toMatchObject([{ kind: 'core', x: 90, y: 60 }])
})

test('a part with none left on either side is greyed but still shakes when tapped, and clears when one is undone or binned', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.unlink()
  const core = root.trayPart('Core')
  await expect(core).not.toHaveAttribute('data-used-up')

  await root.pressPart('Core')
  await root.tapArena(30, 40)
  await root.tapArena(30, 50)
  await root.tapArena(90, 40)
  await expect(core).not.toHaveAttribute('data-used-up')
  await root.tapArena(90, 50)
  await expect(core).toHaveAttribute('data-used-up', 'true')
  await expect(core).toHaveAttribute('aria-description', 'None left')
  await expect(core).toBeEnabled()
  await expect(root.trayPart('Peg')).not.toHaveAttribute('data-used-up')
  await expect(core).toHaveAttribute('aria-pressed', 'true')

  await root.tapArena(30, 60)
  await expect.poll(() => root.motionStarts(core, 'shake')).toBe(1)

  await root.undo.click()
  await expect(core).not.toHaveAttribute('data-used-up')
  await expect(core).not.toHaveAttribute('aria-description')

  await root.tapArena(90, 50)
  await expect(core).toHaveAttribute('data-used-up', 'true')
  await root.pressPart('Core')
  await expect(core).toHaveAttribute('aria-pressed', 'false')
  await root.tapArena(90, 50)
  await root.pressRing('Bin')
  await expect(core).not.toHaveAttribute('data-used-up')
})

test('every refusal of a full part shakes the tray picture again', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.pressPart('Core')
  await root.tapArena(30, 40)
  await root.tapArena(30, 50)
  await expect.poll(async () => (await root.limitDots('Core'))[0]?.filled).toEqual([])
  const full = await root.partIds()

  for (let refusal = 1; refusal <= 3; refusal++) {
    await root.tapArena(30, 60)
    await expect.poll(() => root.motionStarts(root.trayPart('Core'), 'shake')).toBe(refusal)
  }
  expect(await root.partsSince(full)).toEqual([])
})

test('with reduced motion a refusal still shows, without moving', async ({ mountApp, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const { root } = await mountApp()
  await root.verifyIsShown()
  const core = root.trayPart('Core')
  await root.pressPart('Core')
  await root.tapArena(30, 40)
  await root.tapArena(30, 50)
  await expect.poll(async () => (await root.limitDots('Core'))[0]?.filled).toEqual([])
  const calm = await root.lookOf(core)
  const since = await root.cueMark()

  await root.tapArena(30, 60)
  await expect
    .poll(async () => (await root.looksSeen(core, since)).filter((look) => look !== calm))
    .not.toEqual([])
  await expect.poll(() => root.lookOf(core)).toEqual(calm)
  expect(await root.motionStarts(core, 'shake')).toBe(0)
})

test('with a part armed, press and slide shows a ghost under the pointer, snapped as it will land, and it lands there on lift', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.unlink()
  const before = await root.partIds()
  await root.pressPart('Peg')

  await root.pressArena(20.2, 20.3)
  await root.slideTo(40.4, 30.2)
  await expect
    .poll(() => root.ghost())
    .toMatchObject({ refused: false, part: { kind: 'peg', x: 40, y: 30 } })
  await root.slideTo(50.3, 35.4)
  await expect.poll(() => root.ghost()).toMatchObject({ part: { kind: 'peg', x: 50, y: 35 } })
  expect(await root.partsSince(before)).toEqual([])

  await root.lift()
  await expect.poll(() => root.partsSince(before)).toMatchObject([{ kind: 'peg', x: 50, y: 35 }])
  expect(await root.ghost()).toBeNull()
})

test('sliding off the arena hides the ghost and lifting there stamps nothing', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const before = await root.partIds()
  await root.pressPart('Bumper')

  await root.pressArena(100, 40)
  await root.slideTo(110, 40)
  await expect.poll(() => root.ghost()).toMatchObject({ part: { kind: 'bumper' } })
  await root.slideTo(126, 40)
  await expect.poll(() => root.ghost()).toBeNull()

  await root.lift()
  await page.waitForTimeout(SETTLE_MS)
  expect(await root.partsSince(before)).toEqual([])
})

test('a ghost where the stamp would be refused looks refused, and lifting there places nothing and shakes', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.unlink()
  await root.pressPart('Core')
  await root.tapArena(30, 40)
  await root.tapArena(30, 50)
  await expect.poll(async () => (await root.limitDots('Core'))[0]?.filled).toEqual([])
  const full = await root.partIds()

  await root.pressArena(80, 60)
  await root.slideTo(90, 60)
  await expect.poll(() => root.ghost()).toMatchObject({ refused: false, part: { side: 1 } })
  await root.slideTo(30, 60)
  await expect.poll(() => root.ghost()).toMatchObject({ refused: true, part: { side: 0 } })

  await root.lift()
  await expect.poll(() => root.motionStarts(root.trayPart('Core'), 'shake')).toBe(1)
  await page.waitForTimeout(SETTLE_MS)
  expect(await root.partsSince(full)).toEqual([])
})

test('a run plays the stamped build, the tray and arena are locked during it, and Reset brings the build back', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const before = await root.partIds()
  await root.pressPart('Bumper')
  await root.tapArena(60, 30)
  await expect.poll(async () => (await root.partsSince(before)).length).toBe(1)
  const build = await root.snapshot()

  await root.press('Play')
  await expect.poll(async () => (await root.snapshot()).step).toBeGreaterThan(0)
  expect((await root.snapshot()).parts.map((part) => part.id)).toEqual(
    build.parts.map((part) => part.id),
  )
  for (const name of TRAY) await expect(root.trayPart(name)).toBeDisabled()
  await expect(root.trayPart('Bumper')).toHaveAttribute('aria-pressed', 'false')

  await root.press('Pause')
  const held = await root.snapshot()
  await root.tapArena(40, 30)
  await page.waitForTimeout(SETTLE_MS)
  expect((await root.snapshot()).parts).toEqual(held.parts)

  await root.press('Reset')
  await expect.poll(() => root.snapshot()).toEqual(build)
  for (const name of TRAY) await expect(root.trayPart(name)).toBeEnabled()
})

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true })

  test('a tap arms a tray part and a tap on the arena stamps it', async ({ mountApp }) => {
    const { root } = await mountApp()
    await root.verifyIsShown()
    await root.unlink()
    root.useTouchTaps()
    const before = await root.partIds()

    await root.trayPart('Peg').tap()
    await expect(root.trayPart('Peg')).toHaveAttribute('aria-pressed', 'true')
    await root.tapArena(20, 20)
    await root.tapArena(22, 20)

    await expect
      .poll(() => root.partsSince(before))
      .toMatchObject([
        { kind: 'peg', x: 20, y: 20 },
        { kind: 'peg', x: 22, y: 20 },
      ])
  })
  test('a finger press and slide shows the ghost riding above the fingertip, and it lands where the ghost is', async ({
    mountApp,
  }) => {
    const { root } = await mountApp()
    await root.verifyIsShown()
    root.useTouchTaps()
    const before = await root.partIds()
    await root.trayPart('Peg').tap()

    await root.pressArena(50, 50)
    await root.slideTo(60, 50)
    await expect.poll(() => root.ghost()).toMatchObject({ part: { kind: 'peg', x: 60 } })
    const ghost = (await root.ghost())!
    expect((50 - ghost.part.y) * (await root.pxPerStep())).toBeGreaterThanOrEqual(FINGERTIP_PX)
    expect(await root.partsSince(before)).toEqual([])

    await root.lift()
    await expect
      .poll(() => root.partsSince(before))
      .toMatchObject([{ kind: 'peg', x: 60, y: ghost.part.y }])
    expect(await root.ghost()).toBeNull()
  })

  test('the ghost rises gently as a slide begins instead of jumping above the finger', async ({
    mountApp,
  }) => {
    const { root } = await mountApp()
    await root.verifyIsShown()
    root.useTouchTaps()
    await root.trayPart('Peg').tap()

    await root.pressArena(50, 50)
    await root.slideTo(52, 50)
    await expect.poll(() => root.ghost()).toMatchObject({ part: { kind: 'peg', x: 52 } })
    const ghost = (await root.ghost())!
    expect((50 - ghost.part.y) * (await root.pxPerStep())).toBeLessThan(FINGERTIP_PX)
  })

  test('a slide reaches the top of the arena: with the finger in the top band the ghost stays at the top edge', async ({
    mountApp,
  }) => {
    const { root } = await mountApp()
    await root.verifyIsShown()
    await root.unlink()
    root.useTouchTaps()
    const before = await root.partIds()
    await root.trayPart('Peg').tap()

    await root.pressArena(70, 40)
    await root.slideTo(70, 2)
    await expect
      .poll(() => root.ghost())
      .toMatchObject({ refused: false, part: { kind: 'peg', x: 70 } })
    const ghost = (await root.ghost())!
    expect(ghost.part.y).toBeLessThanOrEqual(2)

    await root.lift()
    await expect
      .poll(() => root.partsSince(before))
      .toMatchObject([{ kind: 'peg', x: 70, y: ghost.part.y }])
  })
})
