import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'
import type { Locator, Page } from '@playwright/test'

import type { AppEntry } from '../pages/appRegistry.ts'
import { EXTRA_APPS_KEY, SANDBOX_OFF_KEY } from './homeFixture.ts'

type Box = { x: number; y: number; width: number; height: number }

const intersects = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

export class SandboxPom extends BasePage {
  /** Before mounting: apps the visitor switched off in the sandbox on an earlier visit. */
  static async givenSwitchedOff(page: Page, ids: string[]): Promise<void> {
    await page.evaluate(
      ({ key, value }) => ((globalThis as unknown as Record<string, unknown>)[key] = value),
      {
        key: SANDBOX_OFF_KEY,
        value: ids,
      },
    )
  }

  /** Before mounting: an app added to the registry, with nothing else changed. */
  static async givenAppAddedToRegistry(page: Page, app: AppEntry): Promise<void> {
    await page.evaluate(
      ({ key, value }) => ((globalThis as unknown as Record<string, unknown>)[key] = value),
      {
        key: EXTRA_APPS_KEY,
        value: [app],
      },
    )
  }

  /** Before mounting: counts every animation frame the page asks for. */
  static async countAnimationFrames(page: Page): Promise<() => Promise<number>> {
    await page.evaluate(() => {
      const scope = globalThis as unknown as { __frames: number }
      scope.__frames = 0
      const request = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (callback) => {
        scope.__frames += 1
        return request(callback)
      }
    })
    return () => page.evaluate(() => (globalThis as unknown as { __frames: number }).__frames)
  }

  async verifyIsShown(): Promise<void> {
    await expect(this.page.locator('[data-home="sandbox"]')).toBeVisible()
    await expect(this.page.getByRole('heading', { name: 'home of ed' })).toBeAttached()
    await expect(this.page.locator('[data-home="sandbox"] canvas')).toBeVisible()
  }

  async verifyAppLink(name: string, href: string): Promise<void> {
    const link = this.apps().getByRole('link', { name, exact: true })
    await expect(link).toBeVisible()
    await expect(link).toBeInViewport({ ratio: 0.99 })
    await expect(link).toHaveAttribute('href', href)
  }

  async verifyComingSoonIsNotALink(name: string): Promise<void> {
    await expect(this.apps().getByText(name)).toBeVisible()
    await expect(this.apps().getByRole('link', { name })).toHaveCount(0)
  }

  async verifyAbsent(name: string): Promise<void> {
    await expect(this.apps().getByText(name, { exact: true })).toHaveCount(0)
  }

  /** Tabbing from the top of the page lands on every app's link in turn. */
  async verifyReachableByKeyboard(names: readonly string[]): Promise<void> {
    const reached: string[] = []
    for (let i = 0; i < names.length + 6; i++) {
      await this.page.keyboard.press('Tab')
      reached.push(
        await this.page.evaluate(() => document.activeElement?.textContent?.trim() ?? ''),
      )
    }
    for (const name of names) expect(reached).toContain(name)
  }

  /** No label covers another, the who's-playing chip or the theme toggle. */
  async verifyLabelsKeepClear(): Promise<void> {
    await expect(this.labels().first()).toBeVisible()
    const labels = await this.boxes(this.labels())
    const chrome = [
      ...(await this.boxes(this.page.getByRole('link', { name: /^Sign in$|^Playing as / }))),
      ...(await this.boxes(this.page.getByRole('button', { name: 'Toggle light/dark theme' }))),
    ]
    expect(chrome.length).toBeGreaterThanOrEqual(2)
    for (const [i, label] of labels.entries()) {
      for (const other of labels.slice(i + 1)) expect(intersects(label, other)).toBe(false)
      for (const corner of chrome) expect(intersects(label, corner)).toBe(false)
    }
  }

  /** The app's label says it has the fallback toy, the toy is painted just above it, and the link goes in. */
  async verifyFallbackToyWithWorkingLink(name: string, href: string): Promise<void> {
    const link = this.apps().getByRole('link', { name, exact: true })
    await expect(link).toHaveAttribute('data-toy', 'fallback')
    await this.verifyAppLink(name, href)
    const label = (await link.boundingBox())!
    await expect
      .poll(() => this.paintedPixels({ ...label, y: label.y - 50, height: 50 }))
      .toBeGreaterThan(50)
    await this.page.route(`${href}/**`, (route) =>
      route.fulfill({ contentType: 'text/html', body: `<h1>${name}</h1>` }),
    )
    await link.click()
    await expect(this.page).toHaveURL(`${href}/`)
  }

  async verifyStaticAndPainted(): Promise<void> {
    await this.waitForSettledStage()
    const before = await this.signature()
    expect(before.painted).toBeGreaterThan(0)
    await this.page.waitForTimeout(400)
    expect(await this.signature()).toEqual(before)
  }

  async verifyStageMoves(): Promise<void> {
    await this.waitForSettledStage()
    const before = await this.signature()
    await expect.poll(() => this.signature(), { timeout: 5000 }).not.toEqual(before)
  }

  /** One repaint in the other theme's colours, and no loop starting up. */
  async verifyThemeToggleRepaints(): Promise<void> {
    await this.waitForSettledStage()
    const before = await this.signature()
    await this.page.getByRole('button', { name: 'Toggle light/dark theme' }).click()
    await expect.poll(async () => (await this.signature()).checksum).not.toBe(before.checksum)
    const repainted = await this.signature()
    await this.page.waitForTimeout(400)
    expect(await this.signature()).toEqual(repainted)
  }

  private apps(): Locator {
    return this.page.getByRole('navigation', { name: 'apps' })
  }

  private labels(): Locator {
    return this.page.locator('[data-toy]')
  }

  private async boxes(locator: Locator): Promise<Box[]> {
    const all = await locator.all()
    return (await Promise.all(all.map((item) => item.boundingBox()))).filter(
      (box): box is Box => box !== null,
    )
  }

  private async waitForSettledStage(): Promise<void> {
    await this.verifyIsShown()
    await expect(this.labels().first()).toBeVisible()
    await this.page.evaluate(() => document.fonts.ready.then(() => undefined))
    await expect.poll(async () => (await this.signature()).painted).toBeGreaterThan(0)
  }

  private signature(): Promise<{ painted: number; checksum: number }> {
    return this.page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
      const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
      let painted = 0
      let checksum = 0
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0) continue
        painted++
        const px = data[i]! + data[i + 1]! * 3 + data[i + 2]! * 7 + data[i + 3]! * 11
        checksum = (checksum * 31 + px * (i + 1)) % 2147483647
      }
      return { painted, checksum }
    })
  }

  private paintedPixels(area: Box): Promise<number> {
    return this.page.evaluate((box) => {
      const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
      const scale = canvas.width / canvas.getBoundingClientRect().width
      const { data } = canvas
        .getContext('2d')!
        .getImageData(box.x * scale, box.y * scale, box.width * scale, box.height * scale)
      let painted = 0
      for (let i = 3; i < data.length; i += 4) if (data[i]! > 0) painted++
      return painted
    }, area)
  }
}
