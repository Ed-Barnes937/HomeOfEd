import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from '@playwright/test'
import { createServer } from 'vite'

import type * as Themes from '../src/themes/index.ts'
import type { Snapshot } from '../src/engine/index.ts'

const APP_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outArgument = process.argv[2]
if (!outArgument) throw new Error('usage: node scripts/contactSheet.ts <out dir>')
const OUT_DIR = resolve(outArgument)
const PORT = Number(process.env.CONTACT_SHEET_PORT ?? 3942)
const VIEWPORT = { width: 1440, height: 900 }
const SCALE = 2
const VIEW = { x: 0, y: 0, width: 32, height: 19.2 }

type Side = 0 | 1

function mirrored(side: Side, x: number): number {
  return side === 0 ? x : VIEW.width - x
}

function sceneFor(): Snapshot {
  const parts: Snapshot['parts'][number][] = []
  const marbles: Snapshot['marbles'][number][] = []
  const shots: Snapshot['shots'][number][] = []
  let id = 1
  const part = (kind: string, side: number, x: number, y: number, extra = {}) =>
    parts.push({ id: id++, kind, side, x, y, angle: 0, size: 0, setting: {}, ...extra })
  for (const side of [0, 1] as const) {
    const at = (x: number) => mirrored(side, x)
    part('dropper', side, at(3), 2.5)
    part('core', side, at(3.6), 9)
    part('cannon', side, at(8.4), 8.6)
    for (const x of [2.2, 4.6, 7]) part('block', side, at(x), 13.4)
    part('collector', side, at(6.5), 17.2)
    for (const [step, value] of [1, 2, 4, 8].entries()) {
      marbles.push({ id: id++, side, value, dropper: 0, x: at(9.6 + step * 1.6), y: 3.6 })
      shots.push({ id: id++, side, cannon: 0, value, x: at(10.8 + step * 1.3), y: 12.6 })
    }
    for (const [row, value] of [8, 1].entries()) {
      marbles.push({ id: id++, side, value, dropper: 0, x: at(15.2), y: 7.4 + row * 1.6 })
    }
  }
  part('peg', 0, 13, 16.4)
  part('peg', 1, 19, 16.4)
  part('wall', 1, 16, 16.4, { size: 4 })
  return {
    step: 1,
    pools: [6, 3],
    queued: [],
    parts,
    marbles,
    cannons: parts
      .filter((found) => found.kind === 'cannon')
      .map((cannon) => ({
        id: cannon.id,
        side: cannon.side,
        angle: cannon.side === 0 ? 0 : Math.PI,
      })),
    shots,
  }
}

const server = await createServer({
  root: APP_DIR,
  logLevel: 'error',
  server: { port: PORT, strictPort: true },
})
await server.listen()
const base = `http://localhost:${PORT}`
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal'] })

try {
  const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: SCALE })
  await page.goto(`${base}/`)
  const arena = page.getByTestId('arena')
  await arena.waitFor()
  const arenaBox = (await arena.boundingBox())!
  const pxPerStep = arenaBox.width / 120
  await page.getByRole('button', { name: 'Themes and colours', exact: true }).click()
  await page.getByRole('dialog', { name: 'Themes and colours' }).waitFor()
  await page.waitForTimeout(300)
  const panelShot = await page.screenshot()

  await page.goto(`${base}/sheet`)
  await page.getByTestId('sheet-page').waitFor({ state: 'attached' })
  await page.evaluate(
    async ({ view, scene, pxPerStep, panel }) => {
      const themesUrl = '/src/themes/index.ts'
      const themes = (await import(themesUrl)) as typeof Themes
      const width = Math.round(view.width * pxPerStep)
      const height = Math.round(view.height * pxPerStep)
      document.body.style.margin = '0'
      document.body.style.background = '#3b3847'
      const sheet = document.createElement('div')
      Object.assign(sheet.style, {
        display: 'grid',
        gridTemplateColumns: `repeat(4, ${width}px)`,
        gap: '18px',
        padding: '18px',
        font: '600 14px system-ui',
        color: '#f3ead6',
        width: 'max-content',
      })
      document.body.replaceChildren(sheet)

      const gl = document.createElement('canvas')
      Object.assign(gl.style, { width: `${width}px`, height: `${height}px`, position: 'fixed' })
      gl.style.left = '-9999px'
      document.body.append(gl)
      const theme = themes.toyBox
      const stage = themes.createStage(
        gl,
        theme,
        themes.sidesIn(theme, themes.FIRST_OPEN_PAIR),
        view,
      )

      for (const pair of themes.allowedPairs()) {
        stage.rebake(theme, themes.sidesIn(theme, pair))
        stage.draw(scene)
        const cell = document.createElement('figure')
        cell.style.margin = '0'
        const copy = document.createElement('canvas')
        copy.width = gl.width
        copy.height = gl.height
        Object.assign(copy.style, { width: `${width}px`, height: `${height}px`, display: 'block' })
        copy.getContext('2d')!.drawImage(gl, 0, 0)
        const label = document.createElement('figcaption')
        label.textContent = `${pair[0]} / ${pair[1]}`
        cell.append(copy, label)
        sheet.append(cell)
      }
      stage.destroy()
      gl.remove()

      const shot = document.createElement('img')
      shot.src = `data:image/png;base64,${panel}`
      Object.assign(shot.style, { gridColumn: '1 / -1', width: `${1440 * 0.75}px` })
      sheet.append(shot)
      await shot.decode()
    },
    {
      view: VIEW,
      scene: sceneFor(),
      pxPerStep,
      panel: panelShot.toString('base64'),
    },
  )
  mkdirSync(OUT_DIR, { recursive: true })
  const sheetPath = resolve(OUT_DIR, 'contact-sheet.png')
  await page.screenshot({ path: sheetPath, fullPage: true })
  writeFileSync(resolve(OUT_DIR, 'panel-open.png'), panelShot)
  console.log(`arena ${pxPerStep.toFixed(2)} css px per step; sheet at ${sheetPath}`)
} finally {
  await browser.close()
  await server.close()
}
