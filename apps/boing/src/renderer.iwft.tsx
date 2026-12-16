import { expect } from '@playwright/experimental-ct-react'
import type { Page } from '@playwright/test'

import { RendererProbe } from './testing/RendererProbe.tsx'
import {
  type Bar,
  RENDERER_PROBE_KEY,
  type RendererProbeApi,
  type Rgb,
} from './testing/rendererProbeApi.ts'
import { test } from './testing/iwftTest.tsx'
import { type PixelGrid } from './themes/index.ts'

const PURE_RED: Rgb = [255, 0, 0]
const PURE_BLUE: Rgb = [0, 0, 255]

const GRID: PixelGrid = { perStep: 4, turns: 4 }

async function stretch(
  page: Page,
  grid: PixelGrid | null,
  loadedUnder: PixelGrid | null = grid,
): Promise<Rgb[]> {
  await expect.poll(() => page.evaluate((key) => key in window, RENDERER_PROBE_KEY)).toBe(true)
  return page.evaluate(
    ({ key, grid, loadedUnder }) =>
      (window as unknown as Record<string, RendererProbeApi>)[key]!.stretchTwoTexels(
        grid,
        loadedUnder,
      ),
    { key: RENDERER_PROBE_KEY, grid, loadedUnder },
  )
}

function isHard(row: Rgb[]): boolean {
  return row.every((pixel) => [PURE_RED, PURE_BLUE].some((pure) => same(pixel, pure)))
}

async function redBar(page: Page, grid: PixelGrid | null, bar: Bar): Promise<Rgb[]> {
  await expect.poll(() => page.evaluate((key) => key in window, RENDERER_PROBE_KEY)).toBe(true)
  return page.evaluate(
    ({ key, grid, bar }) =>
      (window as unknown as Record<string, RendererProbeApi>)[key]!.drawRedBar(grid, bar),
    { key: RENDERER_PROBE_KEY, grid, bar },
  )
}

function redAt(row: Rgb[]): number[] {
  return row.flatMap((pixel, x) => (same(pixel, PURE_RED) ? [x] : []))
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from }, (_, at) => from + at)
}

async function overlap(page: Page, blend: 'normal' | 'additive'): Promise<Rgb> {
  await expect.poll(() => page.evaluate((key) => key in window, RENDERER_PROBE_KEY)).toBe(true)
  return page.evaluate(
    ({ key, blend }) =>
      (window as unknown as Record<string, RendererProbeApi>)[key]!.overlapRedThenGreen(blend),
    { key: RENDERER_PROBE_KEY, blend },
  )
}

test('draws hard pixels without smoothing, ready for the pixels theme', async ({ mount, page }) => {
  await mount(<RendererProbe />)

  const hard = await stretch(page, GRID)
  const smooth = await stretch(page, null)

  expect(isHard(hard)).toBe(true)
  expect(hard.filter((pixel) => same(pixel, PURE_RED))).toHaveLength(hard.length / 2)
  expect(smooth.some((pixel) => pixel[0] > 0 && pixel[2] > 0)).toBe(true)
})

test('smooths or keeps hard pixels by the grid it draws under, not the one a sheet was loaded under', async ({
  mount,
  page,
}) => {
  await mount(<RendererProbe />)

  const hard = await stretch(page, GRID, null)
  const smooth = await stretch(page, null, GRID)

  expect(isHard(hard)).toBe(true)
  expect(isHard(smooth)).toBe(false)
})

test('moves what it draws a whole pixel of the grid at a time, and only when a theme asks', async ({
  mount,
  page,
}) => {
  await mount(<RendererProbe />)
  const offGrid: Bar = { x: 0.225, width: 0.25, angle: 0 }

  const snapped = await redBar(page, GRID, offGrid)
  const free = await redBar(page, null, offGrid)

  expect(redAt(snapped)).toEqual(range(0, 20))
  expect(redAt(free)).toEqual(range(8, 28))
})

test('turns what it draws in the steps of the grid, and only when a theme asks', async ({
  mount,
  page,
}) => {
  await mount(<RendererProbe />)
  const level: Bar = { x: 0.5, width: 0.5, angle: 0 }
  const tilted: Bar = { ...level, angle: 0.3 }

  const snappedLevel = await redBar(page, GRID, level)
  const snappedTilted = await redBar(page, GRID, tilted)
  const freeLevel = await redBar(page, null, level)
  const freeTilted = await redBar(page, null, tilted)

  expect(redAt(snappedTilted)).toEqual(redAt(snappedLevel))
  expect(redAt(freeTilted)).not.toEqual(redAt(freeLevel))
})

test('blends additively, ready for the neon theme', async ({ mount, page }) => {
  await mount(<RendererProbe />)

  const [r, g, b] = await overlap(page, 'additive')
  const [nr, ng, nb] = await overlap(page, 'normal')

  expect([r, g, b].map((c) => Math.round(c / 8))).toEqual([16, 16, 0])
  expect([nr, ng, nb].map((c) => Math.round(c / 8))).toEqual([0, 16, 0])
})

function same(a: Rgb, b: Rgb): boolean {
  return a.every((channel, i) => channel === b[i])
}
