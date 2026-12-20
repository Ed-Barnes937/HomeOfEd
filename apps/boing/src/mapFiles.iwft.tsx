import { expect } from '@playwright/experimental-ct-react'

import { CURRENT_FORMAT } from './maps/index.ts'
import { test } from './testing/iwftTest.tsx'

const PEG = { kind: 'peg', turn: 0, size: 0 }

function mapFile(parts: object[], extra: object = {}) {
  return JSON.stringify({ format: 1, mode: 'coreDestruction', mirrorLink: false, parts, ...extra })
}

function onePeg(x: number) {
  return { name: 'map.json', text: mapFile([{ id: 1, x, y: 30, ...PEG }]) }
}

test('six own maps, new and the arrow in all sit inside the shelf', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.openShelf()
  for (let made = 2; made <= 6; made++) {
    await root.shelfMap('New map').click()
    await expect.poll(() => root.ownMapIds()).toHaveLength(made)
    await root.openShelf()
  }

  const shelf = (await root.shelf.boundingBox())!
  for (const name of ['Map 6', 'Save map 6', 'Bin map 1', 'New map', 'Load maps']) {
    const box = (await root.shelfMap(name).boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(shelf.x)
    expect(box.y).toBeGreaterThanOrEqual(shelf.y)
    expect(box.x + box.width).toBeLessThanOrEqual(shelf.x + shelf.width)
    expect(box.y + box.height).toBeLessThanOrEqual(shelf.y + shelf.height)
  }
})

test('the arrow out saves one own map as one file in the saved shape, and starters have none', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.pressPart('Peg')
  await root.tapArena(21, 61)
  await expect.poll(() => root.savedParts()).toContainEqual(expect.objectContaining({ x: 21 }))
  const saved = await root.savedParts()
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
  const file: unknown = JSON.parse(await root.saveMapFile('Save map 1'))
  expect(file).toMatchObject({ format: CURRENT_FORMAT, mode: 'coreDestruction', parts: saved })
  expect(await root.ownMapIds()).toHaveLength(1)
})

test('a saved file loads back as a new own map, and several files arrive together', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.openShelf()
  const text = await root.saveMapFile('Save map 1')
  const [first] = await root.ownMapIds()

  await root.loadFiles([{ name: 'a.json', text }, onePeg(30)])

  await expect.poll(() => root.ownMapIds()).toHaveLength(3)
  await expect(root.shelfMap('Map 3')).toBeVisible()
  expect(await root.motionStarts(root.shelf, 'shake')).toBe(0)
  expect((await root.ownMapIds())[0]).toBe(first)
  expect(await root.openMapId()).toBe(first)
})

test('a bad file is refused with the shake and adds nothing, whatever is wrong with it', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  const before = await root.savedParts()
  await root.openShelf()
  const tooMany = Array.from({ length: 501 }, (_, at) => ({ id: at + 1, x: 10, y: 10, ...PEG }))

  for (const [refusal, text] of [
    'not a map at all',
    '',
    mapFile([{ id: 1, x: 30, y: 30, ...PEG }], { format: 9999 }),
    mapFile([{ id: 1, x: 30, y: 30, kind: 'nope', turn: 0, size: 0 }]),
    mapFile(tooMany),
  ].entries()) {
    await root.loadFiles([{ name: 'bad.json', text }])

    await expect.poll(() => root.motionStarts(root.shelf, 'shake')).toBe(refusal + 1)
    await expect(root.shelf).not.toHaveAttribute('data-refused')
    expect(await root.ownMapIds()).toHaveLength(1)
  }
  expect(await root.savedParts()).toEqual(before)
  await expect(root.shelf).toBeVisible()
})

test('a refused file load thuds once, however many of its files are refused, and a good load is silent', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.openShelf()
  const thuds = async () => (await root.soundsPlayed()).filter((name) => name === 'noneLeft')
  const oversized = mapFile([{ id: 1, x: 30, y: 30, ...PEG }], { padding: 'x'.repeat(200_000) })

  await root.loadFiles([onePeg(30)])
  await expect.poll(() => root.ownMapIds()).toHaveLength(2)
  expect(await thuds()).toEqual([])

  await root.loadFiles([{ name: 'bad.json', text: 'not a map at all' }])
  await expect.poll(thuds).toEqual(['noneLeft'])

  await root.loadFiles([
    { name: 'bad.json', text: '' },
    { name: 'big.json', text: oversized },
    onePeg(31),
  ])
  await expect.poll(() => root.ownMapIds()).toHaveLength(3)
  await expect.poll(thuds).toEqual(['noneLeft', 'noneLeft'])
  await expect.poll(() => root.motionsNow(root.shelf)).toEqual([])
})

test('a file over a part limit is accepted', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.openShelf()
  const cores = [1, 2, 3, 4].map((id) => ({
    id,
    kind: 'core',
    x: 20 + id * 5,
    y: 30,
    turn: 0,
    size: 0,
  }))

  await root.loadFiles([{ name: 'cores.json', text: mapFile(cores) }])

  await expect.poll(() => root.ownMapIds()).toHaveLength(2)
  expect(await root.motionStarts(root.shelf, 'shake')).toBe(0)
})

test('with room for only some of several files, as many as fit are taken and the rest refused', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.openShelf()
  for (let made = 2; made <= 4; made++) {
    await root.shelfMap('New map').click()
    await expect.poll(() => root.ownMapIds()).toHaveLength(made)
    await root.openShelf()
  }

  await root.loadFiles([onePeg(31), onePeg(32), onePeg(33)])

  await expect.poll(() => root.ownMapIds()).toHaveLength(6)
  await expect.poll(() => root.motionStarts(root.shelf, 'shake')).toBe(1)
  await expect(root.shelf).not.toHaveAttribute('data-refused')

  await root.loadFiles([onePeg(34)])

  await expect.poll(() => root.motionStarts(root.shelf, 'shake')).toBe(2)
  expect(await root.ownMapIds()).toHaveLength(6)
})

test('a map the shelf cannot read shows a bin, so a shelf full of them is never stuck', async ({
  mountApp,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  for (let slot = 2; slot <= 6; slot++) await root.plantInStorage(slot, 'junk')
  await root.openShelf()

  expect(await root.ownMapIds()).toHaveLength(6)
  for (let at = 2; at <= 6; at++) await expect(root.shelfMap(`Bin map ${at}`)).toBeVisible()
  await root.shelfMap('New map').click()
  await expect.poll(() => root.motionStarts(root.shelf, 'shake')).toBe(1)

  await root.shelfMap('Bin map 2').click()
  await root.shelfMap('Bin it').click()

  await expect.poll(() => root.ownMapIds()).toHaveLength(5)
  expect(await root.openMapId()).not.toBeNull()
})
