import { expect } from '@playwright/experimental-ct-react'
import type { Page } from '@playwright/test'

import { RendererProbe } from './testing/RendererProbe.tsx'
import { RENDERER_PROBE_KEY, type RendererProbeApi, type Rgb } from './testing/rendererProbeApi.ts'
import { test } from './testing/iwftTest.tsx'

const PURE_RED: Rgb = [255, 0, 0]
const PURE_BLUE: Rgb = [0, 0, 255]

async function stretch(page: Page, smoothing: boolean): Promise<Rgb[]> {
  await expect.poll(() => page.evaluate((key) => key in window, RENDERER_PROBE_KEY)).toBe(true)
  return page.evaluate(
    ({ key, smoothing }) =>
      (window as unknown as Record<string, RendererProbeApi>)[key]!.stretchTwoTexels(smoothing),
    { key: RENDERER_PROBE_KEY, smoothing },
  )
}

async function overlap(page: Page, blend: 'normal' | 'additive'): Promise<Rgb> {
  await expect.poll(() => page.evaluate((key) => key in window, RENDERER_PROBE_KEY)).toBe(true)
  return page.evaluate(
    ({ key, blend }) =>
      (window as unknown as Record<string, RendererProbeApi>)[key]!.overlapRedThenGreen(blend),
    { key: RENDERER_PROBE_KEY, blend },
  )
}

test('draws hard pixels without smoothing, ready for the pixels theme', async ({
  mount,
  page,
}) => {
  await mount(<RendererProbe />)

  const hard = await stretch(page, false)
  const smooth = await stretch(page, true)

  expect(hard.every((pixel) => [PURE_RED, PURE_BLUE].some((pure) => same(pixel, pure)))).toBe(true)
  expect(hard.filter((pixel) => same(pixel, PURE_RED))).toHaveLength(hard.length / 2)
  expect(smooth.some((pixel) => pixel[0] > 0 && pixel[2] > 0)).toBe(true)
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
