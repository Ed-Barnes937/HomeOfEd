import { expect } from '@playwright/experimental-ct-react'

import { DOUBLER_LOOP_STARTER, FORTRESS_STARTER } from './maps/index.ts'
import { type Box, type HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'

test('the shelf shows the three starters, the empty arena, the open map and new, each named, under two headings and with no other words', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await expect(root.shelfButton).toHaveText('')
  await expect(root.shelf).toBeHidden()

  await root.openShelf()

  expect(await root.shelfNames()).toEqual([
    'Plain starter',
    'Doubler loop starter',
    'Fortress starter',
    'Empty arena',
    'Map 1',
    'Save map 1',
    'Name map 1',
    'New map',
    'Load maps',
  ])
  await expect(root.shelf).toHaveText('Premade mapsSaves')
  await expect(root.shelf.getByRole('heading', { level: 2 })).toHaveText(['Premade maps', 'Saves'])
  await expect(root.shelfMap('Map 1')).toHaveAttribute('aria-current', 'true')
})

test('each picture is drawn from its map in the side colours, and the open map follows the build', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.openShelf()

  await expect
    .poll(() => root.pictureColours('Empty arena'))
    .toEqual({
      orangeLeft: 0,
      orangeRight: 0,
      tealLeft: 0,
      tealRight: 0,
    })
  await expect
    .poll(async () => (await root.pictureColours('Plain starter'))?.orangeLeft)
    .toBeGreaterThan(100)
  const starter = (await root.pictureColours('Plain starter'))!
  expect(starter.tealRight).toBeGreaterThan(100)
  expect(starter.orangeRight + starter.tealLeft).toBe(0)
  await expect.poll(() => root.pictureColours('Map 1')).toEqual(starter)

  await root.shelfButton.click()
  await root.pressPart('Core')
  await root.tapArena(40, 50)
  await root.openShelf()

  await expect
    .poll(async () => (await root.pictureColours('Map 1'))?.orangeLeft)
    .toBeGreaterThan(starter.orangeLeft)
})

for (const [name, starter] of [
  ['Doubler loop starter', DOUBLER_LOOP_STARTER],
  ['Fortress starter', FORTRESS_STARTER],
] as const) {
  test(`tapping the ${name.toLowerCase()} opens a copy of it`, async ({ mountApp }) => {
    const { root } = await mountApp()
    await root.verifyIsShown()

    await root.openShelf()
    await root.shelfMap(name).click()

    await expect.poll(() => root.ownMapIds()).toHaveLength(2)
    await expect.poll(() => root.savedParts()).toEqual(starter.parts)
  })
}

test('tapping the starter opens a fresh copy of it as a new map, and the starter itself never changes', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const starter = (await root.snapshot()).parts
  const [first] = await root.ownMapIds()

  await root.openShelf()
  await root.shelfMap('Plain starter').click()

  await expect(root.shelf).toBeHidden()
  await expect.poll(() => root.ownMapIds()).toHaveLength(2)
  const [, copy] = await root.ownMapIds()
  expect(await root.openMapId()).toBe(copy)
  await root.unlink()
  await root.pressPart('Peg')
  await root.tapArena(21, 61)
  await expect.poll(async () => (await root.savedParts()).length).toBe(starter.length + 1)

  await root.openShelf()
  await root.shelfMap('Plain starter').click()

  await expect.poll(() => root.ownMapIds()).toHaveLength(3)
  await expect.poll(async () => (await root.snapshot()).parts).toEqual(starter)
  expect(await root.savedParts()).toHaveLength(starter.length)
  expect(await root.ownMapIds()).toEqual([first, copy, await root.openMapId()])
})

test('the empty arena and new each start an empty map, and the map that was open stays on the shelf', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const [first] = await root.ownMapIds()

  await root.openShelf()
  await root.shelfMap('Empty arena').click()

  await expect.poll(async () => (await root.snapshot()).parts).toEqual([])
  await expect.poll(() => root.ownMapIds()).toHaveLength(2)

  await root.openShelf()
  expect(await root.shelfNames()).toEqual([
    'Plain starter',
    'Doubler loop starter',
    'Fortress starter',
    'Empty arena',
    'Map 1',
    'Save map 1',
    'Bin map 1',
    'Name map 1',
    'Map 2',
    'Save map 2',
    'Name map 2',
    'New map',
    'Load maps',
  ])
  await root.shelfMap('New map').click()

  await expect.poll(() => root.ownMapIds()).toHaveLength(3)
  const [, second, third] = await root.ownMapIds()
  expect(await root.openMapId()).toBe(third)
  expect([first, second, third]).toEqual([...new Set([first, second, third])])
  expect((await root.snapshot()).parts).toEqual([])
})

test('tapping an own map opens it as it was left, asking nothing', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.unlink()
  const [first] = await root.ownMapIds()
  await root.pressPart('Peg')
  await root.tapArena(21, 61)
  await expect.poll(() => root.savedParts()).toContainEqual(expect.objectContaining({ x: 21 }))
  const firstParts = (await root.snapshot()).parts
  await root.openShelf()
  await root.shelfMap('Empty arena').click()
  await root.unlink()
  await root.pressPart('Core')
  await root.tapArena(30, 40)
  await expect.poll(() => root.savedParts()).toMatchObject([{ kind: 'core', x: 30, y: 40 }])

  await root.openShelf()
  await root.shelfMap('Map 1').click()

  await expect(root.shelf).toBeHidden()
  await expect.poll(async () => (await root.snapshot()).parts).toEqual(firstParts)
  expect(await root.openMapId()).toBe(first)

  await root.openShelf()
  await root.shelfMap('Map 2').click()

  await expect
    .poll(async () => (await root.snapshot()).parts)
    .toMatchObject([{ kind: 'core', x: 30, y: 40 }])
  expect(await root.ownMapIds()).toHaveLength(2)
})

test('a bin asks with a tick and a cross: the cross keeps the map, the tick bins it for good, and the open map has no bin', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.openShelf()
  await root.shelfMap('Empty arena').click()
  await expect.poll(() => root.ownMapIds()).toHaveLength(2)
  const [, open] = await root.ownMapIds()
  await root.openShelf()
  await expect(root.shelfMap('Bin map 2')).toHaveCount(0)

  await root.shelfMap('Bin map 1').click()
  await expect(root.shelfMap('Bin it')).toBeVisible()
  await expect(root.shelfMap('Keep it')).toBeVisible()
  await root.shelfMap('Keep it').click()

  await expect(root.shelfMap('Bin map 1')).toBeVisible()
  expect(await root.ownMapIds()).toHaveLength(2)

  await root.shelfMap('Bin map 1').click()
  await root.shelfMap('Bin it').click()

  await expect.poll(() => root.ownMapIds()).toEqual([open])
  expect(await root.shelfNames()).toEqual([
    'Plain starter',
    'Doubler loop starter',
    'Fortress starter',
    'Empty arena',
    'Map 1',
    'Save map 1',
    'Name map 1',
    'New map',
    'Load maps',
  ])
  await expect(root.shelfMap('Map 1')).toHaveAttribute('aria-current', 'true')
  expect(await root.openMapId()).toBe(open)
})

test('with six maps, new, the starter and the empty arena are refused: the shelf shakes, the bins wiggle and no map is dropped', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.openShelf()
  for (let made = 2; made <= 6; made++) {
    await root.shelfMap('New map').click()
    await expect.poll(() => root.ownMapIds()).toHaveLength(made)
    await root.openShelf()
  }
  const full = await root.ownMapIds()
  const open = await root.openMapId()
  expect(await root.motionsNow(root.shelf)).toEqual([])

  for (const [refusal, name] of ['New map', 'Plain starter', 'Empty arena'].entries()) {
    await root.shelfMap(name).click()

    await expect.poll(() => root.motionStarts(root.shelf, 'shake')).toBe(refusal + 1)
    for (const bin of ['Bin map 1', 'Bin map 5']) {
      await expect.poll(() => root.motionStarts(root.shelfMap(bin), 'wiggle')).toBe(refusal + 1)
    }
    expect(await root.ownMapIds()).toEqual(full)
    expect(await root.openMapId()).toBe(open)
    await expect(root.shelf).toBeVisible()
    await expect.poll(() => root.motionsNow(root.shelf)).toEqual([])
  }
})

test('a child names an own map in the field under it, renames it later, and the name stays through undo, a reload and its file', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.pressPart('Peg')
  await root.tapArena(21, 61)
  await expect.poll(() => root.savedParts()).toContainEqual(expect.objectContaining({ x: 21 }))
  await root.openShelf()

  await root.shelfNameTag(1).click()
  await expect(root.shelfNameField(1)).toBeFocused()
  await page.keyboard.type('Castle')
  await root.shelf.getByRole('heading', { name: 'Saves' }).click()
  await expect(root.shelfNameField(1)).toBeHidden()
  await expect(root.shelfMap('Map 1, Castle')).toBeVisible()

  await root.shelfNameTag(1).click()
  await expect(root.shelfNameField(1)).toHaveValue('Castle')
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('  Big red castle on a hill and more')
  await page.keyboard.press('Enter')
  await expect(root.shelfNameField(1)).toBeHidden()
  await expect(root.shelfMap('Map 1, Big red castle on a hi')).toBeVisible()
  expect(await root.savedParts()).toContainEqual(expect.objectContaining({ x: 21 }))

  await page.getByRole('button', { name: 'Undo' }).click()
  await expect.poll(() => root.savedParts()).not.toContainEqual(expect.objectContaining({ x: 21 }))
  await root.reopen()
  await root.openShelf()

  await expect(root.shelfMap('Map 1, Big red castle on a hi')).toBeVisible()
  await expect(root.shelfNameTag(1)).toHaveText('Big red castle on a hi')
  const { fileName, text } = await root.downloadMapFile('Save map 1')
  expect(fileName).toBe('Big red castle on a hi.json')
  expect(JSON.parse(text)).toMatchObject({ name: 'Big red castle on a hi' })
})

const SHELF_VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 844, height: 390 },
]

const PLANTED_NAMES = ['Big red castle on a hill', undefined, 'Fort', undefined, 'Zoom zoom']

async function plantFiveNamedAndUnnamedMaps(root: HomePagePom): Promise<void> {
  for (const [at, name] of PLANTED_NAMES.entries()) {
    const map = { format: 2, mode: 'coreDestruction', mirrorLink: true, parts: [], name }
    await root.plantInStorage(at + 2, JSON.stringify(map))
  }
}

function crossing(some: readonly Box[], others: readonly Box[]): [number, number][] {
  return some.flatMap((a, i) =>
    others.flatMap((b, j): [number, number][] =>
      a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom ? [[i, j]] : [],
    ),
  )
}

function overlapping(boxes: readonly Box[]): [number, number][] {
  const pairs: [number, number][] = []
  boxes.forEach((a, i) =>
    boxes.slice(i + 1).forEach((b, j) => {
      if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)
        pairs.push([i, i + 1 + j])
    }),
  )
  return pairs
}

for (const viewport of SHELF_VIEWPORTS) {
  test.describe(`at ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport })

    test('the save and bin buttons of neighbouring own maps never overlap, nor do the tick and cross, and the name tags cross none of them', async ({
      mountApp,
    }) => {
      const { root } = await mountApp()
      await root.verifyIsShown()
      await plantFiveNamedAndUnnamedMaps(root)
      await root.openShelf()

      const own = await root.shelfRoundButtonBoxes()
      expect(own).toHaveLength(11)
      expect(overlapping(own)).toEqual([])
      const tags = await root.shelfBoxesLabelled(/^Name map/)
      expect(tags).toHaveLength(6)
      expect(crossing(tags, own)).toEqual([])

      await root.shelfMap('Bin map 2').click()
      await expect(root.shelfMap('Bin it')).toBeVisible()
      expect(overlapping(await root.shelfRoundButtonBoxes())).toEqual([])
    })
  })
}

const THEME_NAMES = ['Toy box', 'Cardboard and paper', 'Neon', 'Pixels']
const READABLE = 4.5

for (const viewport of SHELF_VIEWPORTS) {
  for (const theme of THEME_NAMES) {
    test.describe(`at ${viewport.width}x${viewport.height}`, () => {
      test.use({ viewport })

      test(`${theme}: each shelf heading is readable on its own plate, and the shelf still fits the arena`, async ({
        mountApp,
        page,
      }) => {
        const { root } = await mountApp()
        await root.verifyIsShown()
        await root.paintbrush.click()
        await root.themePicture(theme).check()
        await root.paintbrush.click()
        await plantFiveNamedAndUnnamedMaps(root)
        await root.openShelf()
        await expect(root.shelfMap('Map 2, Big red castle on a hill')).toBeVisible()

        const contrasts = await root.shelf
          .getByRole('heading', { level: 2 })
          .evaluateAll((headings) => {
            const pixel = document
              .createElement('canvas')
              .getContext('2d', { willReadFrequently: true })!
            const rgbOf = (colour: string) => {
              pixel.clearRect(0, 0, 1, 1)
              pixel.fillStyle = colour
              pixel.fillRect(0, 0, 1, 1)
              return Array.from(pixel.getImageData(0, 0, 1, 1).data)
            }
            const luminance = ([r, g, b]: number[]) => {
              const [lr, lg, lb] = [r, g, b].map((channel) => {
                const unit = channel! / 255
                return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4
              })
              return 0.2126 * lr! + 0.7152 * lg! + 0.0722 * lb!
            }
            return headings.map((heading) => {
              let behind: Element | null = heading
              while (behind && rgbOf(getComputedStyle(behind).backgroundColor)[3] === 0)
                behind = behind.parentElement
              const text = luminance(rgbOf(getComputedStyle(heading).color))
              const ground = luminance(rgbOf(getComputedStyle(behind!).backgroundColor))
              return (Math.max(text, ground) + 0.05) / (Math.min(text, ground) + 0.05)
            })
          })
        expect(contrasts).toHaveLength(2)
        for (const contrast of contrasts) expect(contrast).toBeGreaterThanOrEqual(READABLE)

        const arena = (await page.getByTestId('arena').boundingBox())!
        const shelf = (await root.shelf.boundingBox())!
        expect(shelf.height).toBeCloseTo(arena.height, 0)
        expect(
          await root.shelf.evaluate((el) => el.scrollHeight - el.clientHeight),
        ).toBeLessThanOrEqual(0)
      })
    })
  }
}
