/* global console, document, localStorage, window */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

import { chromium } from '@playwright/test'

const [base, out, theme] = process.argv.slice(2)
if (!base || !out) {
  console.error('usage: gpu-shots.mjs <baseUrl> <outDir> [themeId]')
  process.exit(2)
}
mkdirSync(out, { recursive: true })

const HOME = 0
const SMALL = 1
const MIDDLE = 2
const LARGE = 3
const views = [
  { tag: 'tablet', viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 },
  { tag: 'phone', viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, touch: true },
  { tag: 'desk', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
]

const browser = await chromium.launch({
  headless: true,
  channel: 'chromium',
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
})
try {
  for (const view of views) {
    const ctx = await browser.newContext({
      viewport: view.viewport,
      deviceScaleFactor: view.deviceScaleFactor,
      hasTouch: view.touch === true,
    })
    const page = await ctx.newPage()
    if (theme)
      await page.addInitScript((id) => {
        localStorage.setItem('fleet:theme', JSON.stringify(id))
        globalThis.__fleetTestTheme = id
      }, theme)
    await page.clock.install()
    await page.goto(base)
    await page.waitForLoadState('networkidle')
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
    await page.screenshot({ path: join(out, `${view.tag}-journey.png`) })
    const first = await journey.evaluate((el) => el.__fleetJourneyHook.stops()[0])
    await page.mouse.click(first.x, first.y)
    const board = page.getByTestId('board-canvas')
    await board.waitFor()
    const planets = () =>
      board.evaluate((el) => {
        const hook = el.__fleetTestHook
        return { planets: hook.planets(), cut: hook.cut() }
      })
    const tapPlanet = async (id) => {
      const { planets: all } = await planets()
      const p = all.find((p) => p.id === id)
      await (view.touch ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y))
    }
    const tapSlice = async (id, slice) => {
      const { planets: all, cut } = await planets()
      const p = all.find((p) => p.id === id)
      const angle = -Math.PI / 2 + ((slice + 0.5) * Math.PI * 2) / cut
      await page.mouse.click(
        p.x + Math.cos(angle) * p.radius * 0.6,
        p.y + Math.sin(angle) * p.radius * 0.6,
      )
    }
    const shot = (what) => page.screenshot({ path: join(out, `${view.tag}-${what}.png`) })
    const shootPause = async () => {
      await page.getByRole('button', { name: 'pause' }).click()
      await page.getByTestId('pause-screen').waitFor()
      await shot('pause')
      await page.getByRole('button', { name: 'resume' }).click()
      await page.clock.runFor(50)
    }
    const shootSandbox = async () => {
      await page.evaluate(() => {
        const finished = Array.from({ length: 200 }, (_, i) => i + 1)
        window.localStorage.setItem('fleet:progress', JSON.stringify({ finished }))
      })
      await page.reload()
      await page.waitForLoadState('networkidle')
      await journey.waitFor()
      const stop = await journey.evaluate((el) =>
        el.__fleetJourneyHook.stops().find((s) => s.kind === 'sandbox'),
      )
      await page.mouse.click(stop.x, stop.y)
      await page.getByTestId('sandbox-screen').waitFor()
      await shot('sandbox')
    }

    await page.clock.runFor(100)
    if (view.touch) {
      await tapPlanet(HOME)
      await page.clock.runFor(50)
      await shot('pick')
      await shootPause()
      await tapPlanet(HOME)
      await tapPlanet(SMALL)
      await page.clock.runFor(1500)
      await shot('sent')
      await shootSandbox()
      await ctx.close()
      console.log(view.tag)
      continue
    }
    await tapPlanet(HOME)
    await tapSlice(HOME, 0)
    await tapPlanet(SMALL)
    await page.clock.runFor(4000)
    await tapSlice(HOME, 0)
    await tapPlanet(MIDDLE)
    await page.clock.runFor(1200)
    await tapSlice(HOME, 1)
    await page.clock.runFor(50)
    await shot('pick')
    await shootPause()

    await tapSlice(HOME, 0)
    await tapPlanet(LARGE)
    await page.clock.runFor(14000)
    for (let i = 0; i < 4; i++) {
      await tapSlice(HOME, 0)
      await tapSlice(HOME, 1)
      await tapPlanet([LARGE, MIDDLE, LARGE, SMALL][i])
      await page.clock.runFor(8000)
    }
    const outcome = await board.evaluate((el) => el.__fleetTestHook.outcome())
    if (outcome !== 'won') throw new Error(`${view.tag}: level 1 not won by the script`)
    await page.clock.runFor(600)
    await shot('won')
    await page.getByRole('button', { name: 'journey' }).click()
    await journey.waitFor()
    await shot('journey-won')
    await shootSandbox()
    await ctx.close()
    console.log(view.tag)
  }
} finally {
  await browser.close()
}
