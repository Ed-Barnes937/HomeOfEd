import { expect } from '@playwright/experimental-ct-react'
import type { Page } from '@playwright/test'

export type HomeChunk = 'PolishHome' | 'SandboxHome'

const CHUNKS: readonly HomeChunk[] = ['PolishHome', 'SandboxHome']

export interface WatchedHomeChunks {
  release(): void
  verifyRequested(chunk: HomeChunk, times: number): Promise<void>
  requests(chunk: HomeChunk): number
}

/** Before mounting: counts each home's chunk requests, and answers the held-back one only on release(). */
export async function watchHomeChunks(page: Page, heldBack: HomeChunk): Promise<WatchedHomeChunks> {
  const counts = new Map<HomeChunk, number>(CHUNKS.map((chunk) => [chunk, 0]))
  let release = (): void => undefined
  const released = new Promise<void>((resolve) => (release = resolve))
  for (const chunk of CHUNKS) {
    await page.route(new RegExp(`${chunk}.*\\.js`), async (route) => {
      counts.set(chunk, counts.get(chunk)! + 1)
      if (chunk === heldBack) await released
      await route.continue()
    })
  }
  return {
    release,
    verifyRequested: (chunk, times) => expect.poll(() => counts.get(chunk)).toBe(times),
    requests: (chunk) => counts.get(chunk)!,
  }
}

/** Before mounting: records each home that reaches the DOM, in order, so a flash of another home shows up. */
export async function recordPaintedHomes(page: Page): Promise<() => Promise<string[]>> {
  await page.evaluate(() => {
    const seen: string[] = []
    ;(globalThis as unknown as { __paintedHomes: string[] }).__paintedHomes = seen
    new MutationObserver(() => {
      for (const element of document.querySelectorAll<HTMLElement>('[data-home]')) {
        const home = element.dataset.home!
        if (seen.at(-1) !== home) seen.push(home)
      }
    }).observe(document, { subtree: true, childList: true, attributes: true })
  })
  return () =>
    page.evaluate(() => (globalThis as unknown as { __paintedHomes: string[] }).__paintedHomes)
}
