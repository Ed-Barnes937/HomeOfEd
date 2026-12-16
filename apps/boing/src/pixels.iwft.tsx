import { expect } from '@playwright/experimental-ct-react'
import type { Page } from '@playwright/test'

import { ARENA, type PartView, type Snapshot } from './engine/index.ts'
import { ThemeProbe } from './testing/ThemeProbe.tsx'
import { THEME_PROBE_KEY, type ThemeProbeApi } from './testing/themeProbeApi.ts'
import { test } from './testing/iwftTest.tsx'

const EMPTY: Snapshot = {
  step: 1,
  pools: [0, 0],
  queued: [],
  parts: [],
  marbles: [],
  cannons: [],
  shots: [],
}

function marbleAt(x: number): Snapshot {
  return { ...EMPTY, marbles: [{ id: 1, side: 0, value: 1, dropper: 0, x, y: 30 }] }
}

function spinnerTurned(turned: number): Snapshot {
  const spinner: PartView = {
    id: 1,
    kind: 'spinner',
    side: 0,
    x: 30,
    y: 30,
    angle: 0,
    size: 12,
    setting: { direction: 1 },
    turned,
  }
  return { ...EMPTY, parts: [spinner] }
}

async function signatureOf(page: Page, snapshot: Snapshot): Promise<string> {
  await expect.poll(() => page.evaluate((key) => key in window, THEME_PROBE_KEY)).toBe(true)
  return page.evaluate(
    ({ key, snapshot }) =>
      (window as unknown as Record<string, ThemeProbeApi>)[key]!.signatureOf(snapshot),
    { key: THEME_PROBE_KEY, snapshot },
  )
}

test('pixels moves a marble a whole pixel at a time', async ({ mount, page }) => {
  await mount(<ThemeProbe themeName="pixels" />)

  const there = await signatureOf(page, marbleAt(30))
  const nudged = await signatureOf(page, marbleAt(30.1))
  const onePixelOn = await signatureOf(page, marbleAt(30.25))

  expect(nudged).toBe(there)
  expect(onePixelOn).not.toBe(there)
})

test('pixels turns a spinner in steps', async ({ mount, page }) => {
  await mount(<ThemeProbe themeName="pixels" />)

  const level = await signatureOf(page, spinnerTurned(0))
  const barelyTurned = await signatureOf(page, spinnerTurned(0.05))
  const turnedAStep = await signatureOf(page, spinnerTurned(Math.PI / 16))

  expect(barelyTurned).toBe(level)
  expect(turnedAStep).not.toBe(level)
})

const TRAY_KINDS = [
  'dropper',
  'collector',
  'doubler',
  'cannon',
  'block',
  'core',
  'peg',
  'wall',
  'spinner',
  'bumper',
] as const

const FEW_COLOURS = 16

test('pixels draws its tray icons in hard pixels with a few colours', async ({ mount, page }) => {
  await mount(<ThemeProbe themeName="pixels" />)
  await expect.poll(() => page.evaluate((key) => key in window, THEME_PROBE_KEY)).toBe(true)

  for (const kind of TRAY_KINDS) {
    const icon = await page.evaluate(
      ({ key, kind }) =>
        (window as unknown as Record<string, ThemeProbeApi>)[key]!.trayIconPixels(kind),
      { key: THEME_PROBE_KEY, kind },
    )
    expect(icon.partlySeeThrough, kind).toBe(0)
    expect(icon.colours, kind).toBeLessThanOrEqual(FEW_COLOURS)
  }
})

function hurt(kind: 'block' | 'core', damage: number): Snapshot {
  const part: PartView = {
    id: 1,
    kind,
    side: 0,
    x: 30,
    y: 30,
    angle: 0,
    size: 0,
    setting: {},
    health: 4,
    damage,
  }
  return { ...EMPTY, parts: [part] }
}

async function colourAt(page: Page, snapshot: Snapshot, x: number, y: number) {
  await expect.poll(() => page.evaluate((key) => key in window, THEME_PROBE_KEY)).toBe(true)
  return page.evaluate(
    ({ key, snapshot, x, y }) =>
      (window as unknown as Record<string, ThemeProbeApi>)[key]!.colourAt(snapshot, x, y),
    { key: THEME_PROBE_KEY, snapshot, x, y },
  )
}

test('pixels knocks chunks off a block and a core once they are nearly gone', async ({
  mount,
  page,
}) => {
  await mount(<ThemeProbe themeName="pixels" />)

  for (const [kind, x, y] of [
    ['block', 30.75, 29.25],
    ['core', 30.75, 29],
  ] as const) {
    const table = await colourAt(page, EMPTY, x, y)
    expect(await colourAt(page, hurt(kind, 0), x, y), kind).not.toEqual(table)
    expect(await colourAt(page, hurt(kind, 3), x, y), kind).toEqual(table)
  }
})

function doubledAt(step: number, queued: boolean): Snapshot {
  const at = (id: number, kind: string, y: number): PartView => ({
    id,
    kind,
    side: 0,
    x: 30,
    y,
    angle: 0,
    size: 0,
    setting: {},
  })
  return {
    ...EMPTY,
    step,
    parts: [at(1, 'dropper', 5), at(2, 'doubler', 60)],
    queued: queued ? [{ dropper: 1, by: 2, value: 2, side: 0, queuedAt: 10 }] : [],
  }
}

test('pixels flies a doubled marble from its doubler up to its dropper', async ({
  mount,
  page,
}) => {
  await mount(<ThemeProbe themeName="pixels" />)

  const table = await colourAt(page, doubledAt(16, false), 30, 33)
  const early = await colourAt(page, doubledAt(12, true), 30, 33)
  const halfway = await colourAt(page, doubledAt(22, true), 30, 33)

  expect(early).toEqual(table)
  expect(halfway).not.toEqual(table)
})

function cannonWithPool(pool: number): Snapshot {
  const cannon: PartView = {
    id: 1,
    kind: 'cannon',
    side: 0,
    x: 30,
    y: 30,
    angle: 0,
    size: 0,
    setting: { stopsShots: false },
  }
  return { ...EMPTY, pools: [pool, 0], parts: [cannon] }
}

test('pixels fills a cannon in steps as its side gathers marbles', async ({ mount, page }) => {
  await mount(<ThemeProbe themeName="pixels" />)

  const fills = []
  for (const pool of [0, 1, 5, 9, 25]) fills.push(await signatureOf(page, cannonWithPool(pool)))

  expect(new Set(fills).size).toBe(5)
})

test('pixels paints its shelf and map pictures on its own table', async ({ mount, page }) => {
  await mount(<ThemeProbe themeName="pixels" />)

  for (const [x, y] of [
    [1, 1],
    [9, 1],
  ] as const) {
    const table = await colourAt(page, EMPTY, x, y)
    const pictured = await page.evaluate(
      ({ key, snapshot, x, y }) =>
        (window as unknown as Record<string, ThemeProbeApi>)[key]!.pictureColourAt(snapshot, x, y),
      { key: THEME_PROBE_KEY, snapshot: EMPTY, x, y },
    )
    expect(pictured).toEqual(table)
  }
})

function pickup(kind: 'collector' | 'doubler', size: number, angle: number): Snapshot {
  const part: PartView = { id: 1, kind, side: 0, x: 30, y: 30, angle, size, setting: {} }
  return { ...EMPTY, parts: [part] }
}

const UNEVEN_PX_PER_STEP = 9.7

test('pixels draws a collector and a doubler without a seam at every size', async ({
  mount,
  page,
}) => {
  await mount(<ThemeProbe themeName="pixels" drawnPxPerStep={UNEVEN_PX_PER_STEP} />)
  await expect.poll(() => page.evaluate((key) => key in window, THEME_PROBE_KEY)).toBe(true)

  for (const kind of ['collector', 'doubler'] as const) {
    for (const size of [8, 14, 20, 26, 32]) {
      for (const angle of [0, Math.PI]) {
        const row = await page.evaluate(
          ({ key, snapshot }) =>
            (window as unknown as Record<string, ThemeProbeApi>)[key]!.rowAt(snapshot, 30.125),
          { key: THEME_PROBE_KEY, snapshot: pickup(kind, size, angle) },
        )
        const perStep = row.length / ARENA.width
        const body = (from: number, to: number) =>
          row.slice(Math.ceil(from * perStep) + 2, Math.floor(to * perStep) - 2)
        const colours = new Set(
          [...body(30 - size / 2 + 0.75, 29), ...body(31, 30 + size / 2 - 0.75)].map((pixel) =>
            pixel.join(','),
          ),
        )
        expect([...colours], `${kind} ${size} ${angle}`).toHaveLength(1)
      }
    }
  }
})

function luminance(rgb: readonly number[]): number {
  const [r, g, b] = rgb.map((channel) => {
    const share = channel / 255
    return share <= 0.03928 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

function contrast(one: readonly number[], other: readonly number[]): number {
  const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a)
  return (light! + 0.05) / (dark! + 0.05)
}

function channels(css: string): number[] {
  return css.match(/\d+/g)!.slice(0, 3).map(Number)
}

test('pixels restyles the page with square corners, whole-pixel hard shadows and a dark icon plate the limit dots sit against', async ({
  mountApp,
  page,
}) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
  await root.paintbrush.click()
  await root.themePicture('Pixels').check()
  await root.paintbrush.click()
  const core = root.trayPart('Core')

  await expect.poll(() => core.evaluate((part) => getComputedStyle(part).borderRadius)).toBe('0px')
  for (const button of [
    core,
    root.control('Play'),
    root.paintbrush,
    page.getByRole('button', { name: 'Undo' }),
  ]) {
    expect(await button.evaluate((el) => getComputedStyle(el).boxShadow)).toMatch(
      / 0px [1-9]\d*px 0px 0px$/,
    )
  }

  const face = channels(await core.evaluate((part) => getComputedStyle(part).backgroundColor))
  const plate = core.locator('img').locator('..')
  const plateBox = (await plate.boundingBox())!
  const dotsTop = (await core.getByTestId('limit-row').first().boundingBox())!.y
  const shot = (await page.screenshot({ clip: plateBox })).toString('base64')
  const column = await page.evaluate(async (png) => {
    const picture = new Image()
    picture.src = `data:image/png;base64,${png}`
    await picture.decode()
    const canvas = document.createElement('canvas')
    canvas.width = picture.width
    canvas.height = picture.height
    const context = canvas.getContext('2d')!
    context.drawImage(picture, 0, 0)
    const { data } = context.getImageData(1, 0, 1, picture.height)
    return Array.from({ length: picture.height }, (_, row) => [
      data[row * 4]!,
      data[row * 4 + 1]!,
      data[row * 4 + 2]!,
    ])
  }, shot)
  const plateColour = column[0]!
  const shownTo = column.findLastIndex((pixel) => pixel.join() === plateColour.join()) + 1

  expect(contrast(plateColour, face)).toBeGreaterThanOrEqual(7)
  expect(
    Math.abs(plateBox.y + (shownTo * plateBox.height) / column.length - dotsTop),
  ).toBeLessThanOrEqual(1)
})
