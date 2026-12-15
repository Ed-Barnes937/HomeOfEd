import { type BrowserType, chromium, expect, test, webkit } from '@playwright/test'
import { createServer } from 'vite'

import { compareRuns, describeDifference, type PlayedMatch } from './compareRuns.ts'

async function playInBrowser(type: BrowserType, origin: string): Promise<PlayedMatch> {
  const browser = await type.launch()
  try {
    const page = await browser.newPage()
    await page.goto(`${origin}/src/crossBrowser/index.html`)
    await page.waitForFunction(() => 'playFixtureMatch' in window)
    return await page.evaluate(() => {
      const played = window as unknown as { playFixtureMatch: () => Promise<PlayedMatch> }
      return played.playFixtureMatch()
    })
  } finally {
    await browser.close()
  }
}

test('the same match gives equal fingerprints and ranking in Chromium and WebKit', async () => {
  const server = await createServer({
    configFile: false,
    root: process.cwd(),
    server: { port: 0 },
    optimizeDeps: { exclude: ['box2d3-wasm'] },
    logLevel: 'warn',
  })
  await server.listen()
  try {
    const origin = server.resolvedUrls!.local[0]!.replace(/\/$/, '')
    const inChromium = await playInBrowser(chromium, origin)
    const inWebkit = await playInBrowser(webkit, origin)

    expect([inChromium.over, inWebkit.over]).toEqual([true, true])
    expect(inChromium.fingerprints.length).toBeGreaterThan(1)
    expect(inChromium.ranking.length).toBeGreaterThan(0)
    const comparison = compareRuns(inChromium, inWebkit)
    expect(
      comparison.same ? 'same' : describeDifference(comparison.difference, ['chromium', 'webkit']),
    ).toBe('same')
  } finally {
    await server.close()
  }
})
