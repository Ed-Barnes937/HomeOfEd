import { expect } from '@playwright/experimental-ct-react'

import { HomePagePom } from './testing/HomePagePom.ts'
import { IwftApp } from './testing/IwftApp.tsx'
import { FIRST_SEED } from './testing/seeds.ts'
import { test } from './testing/iwftTest.tsx'

const ORANGE = 'rgb(242, 140, 40)'
const QUICK_MATCH = JSON.stringify({
  format: 1,
  mode: 'coreDestruction',
  mirrorLink: false,
  parts: [
    ...[10, 20, 30, 40].flatMap((x, lane) => [
      { id: 1 + lane * 3, kind: 'dropper', x, y: 2 },
      { id: 2 + lane * 3, kind: 'collector', x, y: 12, size: 8 },
      { id: 3 + lane * 3, kind: 'cannon', x: 46 + lane * 2, y: 16 + lane * 2 },
    ]),
    { id: 13, kind: 'core', x: 5, y: 40 },
    { id: 14, kind: 'core', x: 62, y: 19 },
  ].map((part) => ({ turn: 0, size: 0, ...part })),
})

test('opens in the build on the plain starter, where nothing moves', async ({ mountApp, page }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  const board = await root.snapshot()
  expect(new Set(board.parts.map((part) => part.kind))).toEqual(
    new Set(['dropper', 'peg', 'collector', 'cannon', 'block', 'core']),
  )
  expect(board).toMatchObject({ step: 0, marbles: [], shots: [] })
  expect(await root.seed()).toBeNull()
  await expect(root.control('Play')).toBeVisible()
  await expect(root.control('Pause')).toBeHidden()
  await expect(root.control('Reset')).toBeHidden()

  await page.waitForTimeout(500)
  expect(await root.snapshot()).toEqual(board)
})

async function drawsAfter(root: HomePagePom, change: () => Promise<unknown>) {
  const before = await root.buildDraws()
  await change()
  await expect.poll(() => root.buildDraws()).toBeGreaterThan(before)
  await expect.poll(() => root.arenaDrawsOver(30)).toBe(0)
}

test('the build draws the arena only when something in its picture changes', async ({
  mount,
  page,
}) => {
  await mount(<IwftApp withTestTheme />)
  const root = new HomePagePom(page)
  await root.verifyIsShown()
  await expect.poll(() => root.arenaDrawsOver(30)).toBe(0)

  await root.press('Play')
  await expect.poll(() => root.arenaDrawsOver(5)).toBeGreaterThan(0)
  await drawsAfter(root, () => root.press('Reset'))

  await drawsAfter(root, async () => {
    await root.clearAll.click()
    await root.clearEverything.click()
  })

  await root.pressPart('Peg')
  await root.pressArena(30, 30)
  await drawsAfter(root, async () => {
    await root.slideTo(40, 30)
    await expect.poll(() => root.ghost()).toMatchObject({ part: { kind: 'peg', x: 40 } })
  })
  await drawsAfter(root, () => root.lift())
  await drawsAfter(root, () => root.undo.click())

  await root.openShelf()
  await root.loadFiles([{ name: 'quick.json', text: QUICK_MATCH }])
  await drawsAfter(root, () => root.shelfMap('Map 2').click())

  await root.paintbrush.click()
  await drawsAfter(root, () => root.colourDot('Left', 'Pink').click())
  await drawsAfter(root, () => root.themePicture('Test').check())

  const viewport = page.viewportSize()!
  await drawsAfter(root, () =>
    page.setViewportSize({ width: viewport.width - 100, height: viewport.height - 60 }),
  )
})

test('Play starts a match from the build, with marbles appearing and falling', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.press('Play')

  await expect.poll(() => root.seed()).toBe(FIRST_SEED)
  const firstSeenY = new Map<number, number>()
  await expect
    .poll(
      async () => {
        const { marbles } = await root.snapshot()
        for (const marble of marbles)
          if (!firstSeenY.has(marble.id)) firstSeenY.set(marble.id, marble.y)
        return Math.max(0, ...marbles.map((marble) => marble.y - firstSeenY.get(marble.id)!))
      },
      { intervals: [50] },
    )
    .toBeGreaterThan(5)
})

test('keeps playing once the cannons fire shots at the blocks and cores', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.press('Play')

  await expect.poll(async () => (await root.snapshot()).shots.length).toBeGreaterThan(0)
  const firing = await root.snapshot()
  await expect.poll(async () => (await root.snapshot()).step).toBeGreaterThan(firing.step + 60)
})

test('the run controls are buttons with a name and no words', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await expect(root.control('Play')).toHaveText('')
  await root.press('Play')

  for (const name of ['Pause', 'Reset', '1x speed', '2x speed', '4x speed'] as const) {
    await expect(root.control(name)).toBeVisible()
    await expect(root.control(name)).toHaveText('')
  }
  await expect(root.control('1x speed')).toHaveAttribute('aria-pressed', 'true')

  await root.press('4x speed')
  await expect(root.control('4x speed')).toHaveAttribute('aria-pressed', 'true')
  await expect(root.control('1x speed')).toHaveAttribute('aria-pressed', 'false')
})

test('Pause holds the match, Play carries on, Reset brings the build back exactly as it was and the next Play has a fresh seed', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const build = await root.snapshot()

  await root.press('Play')
  await expect.poll(async () => (await root.snapshot()).step).toBeGreaterThan(30)
  await root.press('Pause')
  const held = await root.snapshot()
  await page.waitForTimeout(300)
  expect((await root.snapshot()).step).toBe(held.step)

  await root.press('Play')
  await expect.poll(async () => (await root.snapshot()).step).toBeGreaterThan(held.step)

  await root.press('Reset')
  await expect.poll(() => root.snapshot()).toEqual(build)
  expect(await root.seed()).toBeNull()
  await expect(root.control('Play')).toBeVisible()

  await root.press('Play')
  await expect.poll(() => root.seed()).toBe(FIRST_SEED + 1)
})

test('a finished match shows the winning side in its colour, then goes back to the build by itself', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.openShelf()
  await root.loadFiles([{ name: 'quick.json', text: QUICK_MATCH }])
  await root.shelfMap('Map 2').click()
  await expect.poll(async () => (await root.buildParts()).length).toBe(14)
  const build = await root.snapshot()

  await root.press('Play')
  await root.press('4x speed')

  await expect
    .poll(async () =>
      (await root.snapshot()).parts.some(
        (part) => part.kind === 'core' && part.damage === part.health,
      ),
    )
    .toBe(true)
  await expect(root.result).toBeVisible()
  await expect(root.result).toHaveAccessibleName('Left side wins')
  await expect(root.result).toHaveText('')
  await expect(root.resultMark).toHaveCSS('color', ORANGE)

  await expect(root.result).toBeHidden()
  await expect.poll(() => root.snapshot()).toEqual(build)
  await expect(root.control('Play')).toBeVisible()
})
