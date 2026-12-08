/* global console, document */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

import { chromium } from '@playwright/test'

const [base, out] = process.argv.slice(2)
if (!base || !out) {
  console.error('usage: gpu-shots-picks.mjs <baseUrl> <outDir>')
  process.exit(2)
}
mkdirSync(out, { recursive: true })

const HOME = 0
const level = {
  cut: 8,
  readout: 'ships',
  planets: [
    { x: 0.42, y: 0.5, radius: 26, owner: 'you', ships: 40 },
    { x: 0.62, y: 0.42, radius: 22, owner: 'foe', ships: 30 },
    { x: 0.25, y: 0.3, radius: 18, owner: 'neutral', ships: 10 },
  ],
}
const views = [
  { tag: 'landscape', viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 },
  { tag: 'portrait', viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, touch: true },
]
const picks = [
  { name: '1', slices: 1 },
  { name: 'half', slices: 4 },
  { name: 'all', slices: 8 },
]

const browser = await chromium.launch({
  headless: true,
  channel: 'chromium',
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
})

async function shoot(view, pick) {
  const ctx = await browser.newContext({
    viewport: view.viewport,
    deviceScaleFactor: view.deviceScaleFactor,
    hasTouch: view.touch === true,
  })
  const page = await ctx.newPage()
  await page.addInitScript((l) => {
    globalThis.__fleetTestLevels = [l]
  }, level)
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
  const first = await journey.evaluate((el) => el.__fleetJourneyHook.stops()[0])
  await page.mouse.click(first.x, first.y)
  const board = page.getByTestId('board-canvas')
  await board.waitFor()
  const home = () =>
    board.evaluate((el, id) => el.__fleetTestHook.planets().find((p) => p.id === id), HOME)
  const tap = (x, y) => (view.touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
  await page.clock.runFor(100)
  const p = await home()
  if (view.touch) {
    for (let i = 0; i < pick.slices; i++) await tap(p.x, p.y)
  } else {
    await tap(p.x, p.y)
    const selected = await home()
    for (let slice = 0; slice < pick.slices; slice++) {
      const angle = -Math.PI / 2 + ((slice + 0.5) * Math.PI * 2) / level.cut
      await tap(
        selected.x + Math.cos(angle) * selected.radius * 0.6,
        selected.y + Math.sin(angle) * selected.radius * 0.6,
      )
    }
  }
  const picked = await board.evaluate((el) => el.__fleetTestHook.pick())
  if (picked.length !== pick.slices) throw new Error(`${view.tag}: picked ${picked.length}`)
  await page.clock.runFor(50)
  await page.screenshot({ path: join(out, `${view.tag}-pick-${pick.name}.png`) })
  await ctx.close()
}

try {
  for (const view of views) for (const pick of picks) await shoot(view, pick)
  console.log('done')
} finally {
  await browser.close()
}
