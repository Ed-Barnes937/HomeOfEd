import { expect } from '@playwright/experimental-ct-react'

import { type MapPart } from './engine/index.ts'
import { type HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'

const LEFT_CANNON = { id: 9, x: 10, y: 57 }
const RIGHT_CANNON = { id: 59 }

test('the chain sits on the centre line, starts on, and a stamp places a mirrored twin from each side with one sound', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await expect(root.chain).toHaveAttribute('aria-pressed', 'true')
  const arena = (await root.arena.boundingBox())!
  const chain = (await root.chain.boundingBox())!
  expect(Math.abs(chain.x + chain.width / 2 - (arena.x + arena.width / 2))).toBeLessThan(1)
  const before = await root.buildParts()
  const dotsBefore = await filledDots(root, 'Cannon')

  await root.pressPart('Cannon')
  await root.tapArena(30, 62)

  await expect.poll(async () => (await root.buildParts()).length).toBe(before.length + 2)
  const [part, twin] = (await root.buildParts()).slice(-2)
  expect(part).toMatchObject({ kind: 'cannon', x: 30, y: 62, turn: 0, twin: twin!.id })
  expect(twin).toMatchObject({ kind: 'cannon', x: 90, y: 62, turn: 12, twin: part!.id })
  expect(await filledDots(root, 'Cannon')).toEqual(dotsBefore.map((left) => left - 1))
  expect((await root.soundsPlayed()).filter((name) => name === 'stamp')).toEqual(['stamp'])
  await expect.poll(() => root.savedParts()).toEqual(await root.buildParts())
})

test('when the twin side has none left, the stamp is refused for both', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.chain.click()
  await root.pressPart('Core')
  await root.tapArena(90, 40)
  await root.tapArena(90, 50)
  await expect.poll(() => filledDots(root, 'Core')).toEqual([2, 0])
  await root.chain.click()
  const before = await root.buildParts()

  await root.tapArena(30, 40)

  await expect.poll(() => root.motionStarts(root.trayPart('Core'), 'shake')).toBe(1)
  expect(await root.buildParts()).toEqual(before)
  expect(await filledDots(root, 'Core')).toEqual([2, 0])
})

interface Twins {
  readonly wall: number
  readonly wallTwin: number
  readonly spinner: number
  readonly spinnerTwin: number
}

const TWINNED_EDITS: readonly {
  readonly name: string
  readonly edit: (root: HomePagePom) => Promise<void>
  readonly mirrored: (
    pair: (id: number, twin: number) => Promise<unknown[]>,
    twins: Twins,
  ) => Promise<void>
}[] = [
  {
    name: 'a turn',
    edit: async (root) => {
      await root.tapArena(90, 62)
      await root.pressRing('Turn right')
    },
    mirrored: async (pair, { wall, wallTwin }) =>
      expect(await pair(wall, wallTwin)).toMatchObject([{ turn: 23 }, { turn: 13 }]),
  },
  {
    name: 'a longer wall',
    edit: async (root) => {
      await root.tapArena(90, 62)
      await root.pressRing('Longer')
    },
    mirrored: async (pair, { wall, wallTwin }) => {
      const [longer, longerTwin] = (await pair(wall, wallTwin)) as MapPart[]
      expect(longer!.size).toBe(20)
      expect(longerTwin!.size).toBe(longer!.size)
    },
  },
  {
    name: 'a shots setting',
    edit: async (root) => {
      await root.tapArena(90, 62)
      await root.pressRing('Stops shots')
    },
    mirrored: async (pair, { wall, wallTwin }) =>
      expect(await pair(wall, wallTwin)).toMatchObject([
        { setting: { stopsShots: false } },
        { setting: { stopsShots: false } },
      ]),
  },
  {
    name: 'a spin',
    edit: async (root) => {
      await root.tapArena(80, 35)
      await root.pressRing('Spins clockwise')
    },
    mirrored: async (pair, { spinner, spinnerTwin }) =>
      expect(await pair(spinner, spinnerTwin)).toMatchObject([
        { setting: { direction: -1 } },
        { setting: { direction: 1 } },
      ]),
  },
  {
    name: 'a move',
    edit: (root) => root.dragArena({ x: 30, y: 62 }, { x: 40, y: 55 }),
    mirrored: async (pair, { wall, wallTwin }) =>
      expect(await pair(wall, wallTwin)).toMatchObject([
        { x: 40, y: 55 },
        { x: 80, y: 55 },
      ]),
  },
  {
    name: 'a bin',
    edit: async (root) => {
      await root.tapArena(90, 62)
      await root.pressRing('Bin')
    },
    mirrored: async (pair, { wall, wallTwin }) =>
      expect(await pair(wall, wallTwin)).toEqual([undefined, undefined]),
  },
]

for (const { name, edit, mirrored } of TWINNED_EDITS) {
  test(`${name} changes both twins, mirrored, and undo takes it back from both as one step`, async ({
    mountApp,
  }) => {
    const { root } = await mountApp()
    await root.verifyIsShown()
    await root.pressPart('Wall')
    await root.tapArena(30, 62)
    await root.pressPart('Spinner')
    await root.tapArena(40, 35)
    await root.pressPart('Spinner')
    await expect.poll(async () => (await root.buildParts()).at(-1)?.kind).toBe('spinner')
    const before = await root.buildParts()
    const [wall, wallTwin, spinner, spinnerTwin] = before.slice(-4).map((part) => part.id)
    const pair = async (id: number, twin: number) => [
      await root.buildPart(id),
      await root.buildPart(twin),
    ]

    await edit(root)
    await changedFrom(root, before)
    await mirrored(pair, {
      wall: wall!,
      wallTwin: wallTwin!,
      spinner: spinner!,
      spinnerTwin: spinnerTwin!,
    })

    await root.undo.click()
    await expect.poll(() => root.buildParts()).toEqual(before)
  })
}

test('a move refused for one twin is refused for both', async ({ mountApp, page }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const before = await root.buildParts()

  await root.pressArena(LEFT_CANNON.x, LEFT_CANNON.y)
  await root.slideTo(60, LEFT_CANNON.y)
  await expect.poll(() => root.ghost()).toMatchObject({ refused: true })
  await root.lift()

  await expect.poll(() => root.motionStarts(root.trayPart('Cannon'), 'shake')).toBe(1)
  await page.waitForTimeout(300)
  expect(await root.buildParts()).toEqual(before)
})

test('with the link off new parts are placed alone, twins already made stay linked, and the link is saved with the map', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const before = await root.buildParts()

  await root.chain.click()
  await expect(root.chain).toHaveAttribute('aria-pressed', 'false')
  await expect.poll(() => root.savedMirrorLink()).toBe(false)
  await root.pressPart('Peg')
  await root.tapArena(30, 62)
  await root.pressPart('Peg')

  await expect.poll(async () => (await root.buildParts()).length).toBe(before.length + 1)
  expect((await root.buildParts()).at(-1)).not.toHaveProperty('twin')
  await root.dragArena(LEFT_CANNON, { x: 20, y: 55 })
  await expect.poll(() => root.buildPart(RIGHT_CANNON.id)).toMatchObject({ x: 100, y: 55 })

  for (let undone = 0; undone < 3; undone++) await root.undo.click()
  await expect(root.chain).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => root.savedMirrorLink()).toBe(true)
  expect(await root.buildParts()).toEqual(before)
})

async function filledDots(root: HomePagePom, name: string): Promise<number[]> {
  return (await root.limitDots(name)).map((row) => row.filled.length)
}

async function changedFrom(root: HomePagePom, before: MapPart[]): Promise<MapPart[]> {
  await expect.poll(() => root.buildParts()).not.toEqual(before)
  return root.buildParts()
}
