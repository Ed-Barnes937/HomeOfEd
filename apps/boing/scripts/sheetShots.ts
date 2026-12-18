import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from '@playwright/test'
import { createServer } from 'vite'

const APP_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outArgument = process.argv[2]
if (!outArgument) throw new Error('usage: node scripts/sheetShots.ts <out dir>')
const OUT_DIR = resolve(outArgument)
const PORT = Number(process.env.SHEET_SHOTS_PORT ?? 3943)
const VIEWPORT = { width: 1440, height: 900 }

const server = await createServer({
  root: APP_DIR,
  logLevel: 'error',
  server: { port: PORT, strictPort: true },
})
await server.listen()
const base = `http://localhost:${PORT}`
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal'] })

try {
  mkdirSync(OUT_DIR, { recursive: true })
  const game = await browser.newPage({ viewport: VIEWPORT })
  await game.goto(`${base}/`)
  const arena = (await game.getByTestId('arena').boundingBox())!
  console.log(
    `arena on a ${VIEWPORT.width} wide page: ${(arena.width / 120).toFixed(2)} px per step`,
  )
  await game.close()

  for (const scale of [1, 2]) {
    const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: scale })
    await page.goto(`${base}/sheet`)
    const sheet = page.getByTestId('sheet-page')
    await sheet.and(page.locator('[aria-busy="false"]')).waitFor({ timeout: 120_000 })
    if (scale === 1) {
      await page.screenshot({ path: resolve(OUT_DIR, 'sheet-full.png'), fullPage: true })
    } else {
      const pairs = page.getByRole('region', { name: /toy box, / })
      await pairs.first().screenshot({ path: resolve(OUT_DIR, 'sheet-pair-first.png') })
      await page
        .getByRole('region', { name: 'toy box, yellow and purple' })
        .screenshot({ path: resolve(OUT_DIR, 'sheet-pair-yellow-purple.png') })
    }
    await page.close()
  }
  console.log(`sheet shots in ${OUT_DIR}`)
} finally {
  await browser.close()
  await server.close()
}
