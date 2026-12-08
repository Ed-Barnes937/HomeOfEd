/* global console, document, window */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

import { chromium } from '@playwright/test'

const [base, out] = process.argv.slice(2)
if (!base || !out) {
  console.error('usage: gpu-shots-themes.mjs <baseUrl> <outDir>')
  process.exit(2)
}
mkdirSync(out, { recursive: true })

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
    await page.goto(base)

    const renderer = await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2')
      const info = gl?.getExtension('WEBGL_debug_renderer_info')
      return info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : 'none'
    })
    if (!/ANGLE Metal/.test(renderer)) throw new Error(`not the real GPU: ${renderer}`)

    await page.getByTestId('journey-canvas').waitFor()
    await page.getByRole('button', { name: 'themes', exact: true }).click()
    await page.getByTestId('theme-picker').waitFor()
    await page.screenshot({ path: join(out, `${view.tag}-picker.png`) })

    const unlocked = page.getByTestId('theme-picker').locator('button:not([disabled])')
    if ((await unlocked.count()) > 1) {
      await unlocked.nth(1).click()
      await page.screenshot({ path: join(out, `${view.tag}-picker-switched.png`) })
    }
    await ctx.close()
  }
} finally {
  await browser.close()
}
