/* global console, document */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

import { chromium } from '@playwright/test'

const [base, out, theme] = process.argv.slice(2)
if (!base || !out) {
  console.error('usage: gpu-shots-readout.mjs <baseUrl> <outDir> [themeId]')
  process.exit(2)
}
mkdirSync(out, { recursive: true })

const HOME = 0
const TARGET = 1
const levelWith = (readout, ships) => ({
  cut: 8,
  readout,
  planets: [
    { x: 0.3, y: 0.5, radius: 16, owner: 'you', ships },
    { x: 0.7, y: 0.5, radius: 24, owner: 'neutral', ships: 50 },
  ],
})

const browser = await chromium.launch({
  headless: true,
  channel: 'chromium',
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
})

async function session({ readout, ships, reducedMotion }, run) {
  const ctx = await browser.newContext({
    viewport: { width: 1180, height: 820 },
    deviceScaleFactor: 2,
    reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
  })
  const page = await ctx.newPage()
  if (theme) await page.addInitScript((id) => (globalThis.__fleetTestTheme = id), theme)
  await page.addInitScript(
    (level) => {
      globalThis.__fleetTestLevels = { levels: [level] }
    },
    levelWith(readout, ships),
  )
  await page.clock.install()
  await page.goto(base)
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000)
  const renderer = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2')
    const info = gl?.getExtension('WEBGL_debug_renderer_info')
    return info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : 'none'
  })
  if (!/ANGLE Metal/.test(renderer)) throw new Error(`not the real GPU: ${renderer}`)
  const journey = page.getByTestId('journey-canvas')
  await journey.waitFor()
  await page.evaluate(() => document.fonts.ready)
  const first = await journey.evaluate((el) => el.__fleetJourneyHook.stops()[0])
  await page.mouse.click(first.x, first.y)
  const board = page.getByTestId('board-canvas')
  await board.waitFor()
  const planet = (id) =>
    board.evaluate((el, id) => el.__fleetTestHook.planets().find((p) => p.id === id), id)
  const tapPlanet = async (id) => {
    const p = await planet(id)
    await page.mouse.click(p.x, p.y)
  }
  const tapSlice = async (slice) => {
    const p = await planet(HOME)
    const angle = -Math.PI / 2 + ((slice + 0.5) * Math.PI * 2) / 8
    await page.mouse.click(
      p.x + Math.cos(angle) * p.radius * 0.6,
      p.y + Math.sin(angle) * p.radius * 0.6,
    )
  }
  await page.clock.runFor(100)
  await tapPlanet(HOME)
  await run({
    page,
    tapPlanet,
    tapSlice,
    shot: (name) => page.screenshot({ path: join(out, name) }),
  })
  await ctx.close()
}

try {
  for (const readout of ['ships', 'fraction', 'percent']) {
    await session({ readout, ships: 20 }, async ({ page, tapSlice, shot }) => {
      for (const slice of [0, 1, 2]) await tapSlice(slice)
      await page.clock.runFor(50)
      await shot(`eighths-${readout}.png`)
    })
  }
  for (const reducedMotion of [false, true]) {
    await session({ readout: 'percent', ships: 3, reducedMotion }, async (s) => {
      await s.tapSlice(0)
      await s.tapPlanet(TARGET)
      await s.page.clock.runFor(reducedMotion ? 70 : 40)
      await s.shot(reducedMotion ? 'refused-flash.png' : 'refused-shake.png')
    })
  }
  console.log('done')
} finally {
  await browser.close()
}
