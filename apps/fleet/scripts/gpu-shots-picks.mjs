/* global console, document, localStorage */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

import { chromium } from '@playwright/test'

const [base, out, theme] = process.argv.slice(2)
if (!base || !out) {
  console.error('usage: gpu-shots-picks.mjs <baseUrl> <outDir> [themeId]')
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
const sentLevel = {
  cut: 8,
  readout: 'ships',
  planets: [
    { x: 0.2, y: 0.62, radius: 26, owner: 'you', ships: 40 },
    { x: 0.24, y: 0.28, radius: 22, owner: 'you', ships: 20 },
    { x: 0.52, y: 0.4, radius: 22, owner: 'neutral', ships: 10 },
    { x: 0.82, y: 0.58, radius: 26, owner: 'foe', ships: 40 },
  ],
  foe: {
    thinkInterval: 1.2,
    jitter: 0,
    fewestShips: 1,
    share: 0.5,
    targeting: 'nearest',
    reinforce: false,
    justEnough: false,
    keepsASlice: false,
  },
}
const NEUTRAL = 2
const SMALLEST_RADIUS = 19
const smallestLevel = {
  ...level,
  planets: [{ ...level.planets[0], radius: SMALLEST_RADIUS }, ...level.planets.slice(1)],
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

async function openBoard(view, testLevel, quiet = false) {
  const ctx = await browser.newContext({
    viewport: view.viewport,
    deviceScaleFactor: view.deviceScaleFactor,
    hasTouch: view.touch === true,
  })
  const page = await ctx.newPage()
  await page.addInitScript(
    ([l, id, hintsDone]) => {
      globalThis.__fleetTestLevels = { levels: [l] }
      if (id) {
        localStorage.setItem('fleet:theme', JSON.stringify(id))
        globalThis.__fleetTestTheme = id
      }
      if (hintsDone) {
        const steps = ['select', 'pick', 'send']
        localStorage.setItem('fleet:hints', JSON.stringify({ toggle: steps, 'count-up': steps }))
      }
    },
    [testLevel, theme, quiet],
  )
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
  const first = await journey.evaluate((el) => el.__fleetJourneyHook.stops()[0])
  await page.mouse.click(first.x, first.y)
  const board = page.getByTestId('board-canvas')
  await board.waitFor()
  return { ctx, page, board }
}

async function shoot(view, pick, testLevel = level, tag = 'pick') {
  const { ctx, page, board } = await openBoard(view, testLevel, tag === 'smallest')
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
      const angle = -Math.PI / 2 + ((slice + 0.5) * Math.PI * 2) / testLevel.cut
      await tap(
        selected.x + Math.cos(angle) * selected.radius * 0.6,
        selected.y + Math.sin(angle) * selected.radius * 0.6,
      )
    }
  }
  const picked = await board.evaluate((el) => el.__fleetTestHook.pick())
  if (picked.length !== pick.slices) throw new Error(`${view.tag}: picked ${picked.length}`)
  await page.clock.runFor(50)
  await page.screenshot({ path: join(out, `${view.tag}-${tag}-${pick.name}.png`) })
  if (tag === 'smallest') {
    const at = await home()
    const reach = at.radius * 2.6
    await page.screenshot({
      path: join(out, `${view.tag}-${tag}-${pick.name}-crop.png`),
      clip: { x: at.x - reach, y: at.y - reach, width: reach * 2, height: reach * 2 },
    })
  }
  await ctx.close()
}

async function shootSent(view) {
  const { ctx, page, board } = await openBoard(view, sentLevel)
  const planet = (id) =>
    board.evaluate((el, id) => el.__fleetTestHook.planets().find((p) => p.id === id), id)
  await page.clock.runFor(100)
  const from = await planet(HOME)
  await page.mouse.click(from.x, from.y)
  const selected = await planet(HOME)
  await page.mouse.click(selected.x, selected.y - selected.radius * 0.6)
  const to = await planet(NEUTRAL)
  await page.mouse.click(to.x, to.y)
  await page.mouse.click(view.viewport.width * 0.5, view.viewport.height * 0.9)
  await page.clock.runFor(1600)
  const state = await board.evaluate((el) => ({
    selected: el.__fleetTestHook.selected(),
    fleets: el.__fleetTestHook.fleets().map((f) => f.owner),
  }))
  if (state.selected !== null) throw new Error(`${view.tag}: still selected`)
  if (!state.fleets.includes('you') || !state.fleets.includes('foe'))
    throw new Error(`${view.tag}: fleets in flight ${state.fleets.join(',')}`)
  await page.screenshot({ path: join(out, `${view.tag}-board-sent.png`) })
  await ctx.close()
}

try {
  for (const view of views) for (const pick of picks) await shoot(view, pick)
  for (const view of views)
    for (const pick of [...picks, { name: '3', slices: 3 }])
      await shoot(view, pick, smallestLevel, 'smallest')
  await shootSent(views[0])
  console.log('done')
} finally {
  await browser.close()
}
