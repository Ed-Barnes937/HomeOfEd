import { expect } from '@playwright/experimental-ct-react'

import { test } from './testing/iwftTest.tsx'

const WIGGLE = /wiggle/
const SHAKE = /shake/
const ORANGE = 'rgb(242, 140, 40)'
const TEAL = 'rgb(31, 169, 156)'
const SETTLE_MS = 300
const TAPS_APART_MS = 120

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
  await expect(peg.locator('img')).toHaveCSS('animation-name', WIGGLE)

  await root.pressPart('Wall')
  await expect(wall).toHaveAttribute('aria-pressed', 'true')
  await expect(peg).toHaveAttribute('aria-pressed', 'false')
  await expect(peg.locator('img')).toHaveCSS('animation-name', 'none')

  await root.pressPart('Wall')
  await expect(wall).toHaveAttribute('aria-pressed', 'false')
  await expect(wall.locator('img')).toHaveCSS('animation-name', 'none')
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
  await expect(root.trayPart('Peg').locator('img')).toHaveCSS('animation-name', 'none')
})

test('an armed part stamps on every tap of the arena, snapped to the grid, blocks to a coarser one', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const before = await root.partIds()

  await root.tapArena(21.2, 61.3)
  await page.waitForTimeout(SETTLE_MS)
  expect(await root.partsSince(before)).toEqual([])

  await root.pressPart('Peg')
  await root.tapArena(21.2, 61.3)
  await root.tapArena(24.6, 50.2)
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
  const core = root.trayPart('Core')

  await root.pressPart('Core')
  await root.tapArena(30, 40)
  await root.tapArena(30, 50)
  await expect
    .poll(async () => (await root.limitDots('Core'))[0])
    .toEqual({ filled: [], hollow: 3 })
  const full = await root.partIds()

  await root.tapArena(30, 60)
  await expect(core.locator('img')).toHaveCSS('animation-name', SHAKE)
  await page.waitForTimeout(SETTLE_MS)
  expect(await root.partsSince(full)).toEqual([])

  await root.tapArena(90, 60)
  await expect.poll(() => root.partsSince(full)).toMatchObject([{ kind: 'core', x: 90, y: 60 }])
})

test('every refusal of a full part shakes the tray picture again', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.pressPart('Core')
  await root.tapArena(30, 40)
  await root.tapArena(30, 50)
  await expect.poll(async () => (await root.limitDots('Core'))[0]?.filled).toEqual([])
  const full = await root.partIds()

  await root.watchShakes('Core')
  await root.tapArenaRepeatedly(30, 60, 3, TAPS_APART_MS)

  await expect.poll(() => root.shookSinceLastTap()).toBe(true)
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
  await root.watchLooks('Core')
  await expect.poll(() => root.lookOf('Core')).not.toEqual('')
  const calm = await root.lookOf('Core')

  await root.tapArena(30, 60)
  await expect
    .poll(async () => (await root.looksSeen('Core')).filter((look) => look !== calm))
    .not.toEqual([])
  await expect(core.locator('img')).toHaveCSS('animation-name', 'none')
  await expect.poll(() => root.lookOf('Core')).toEqual(calm)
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
})
