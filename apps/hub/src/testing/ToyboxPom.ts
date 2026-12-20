import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'
import type { Locator, Page } from '@playwright/test'

type Box = { x: number; y: number; width: number; height: number }

const intersects = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

type Centres = Record<string, { x: number; y: number }>

export class ToyboxPom extends BasePage {
  static async countScheduledMotion(page: Page): Promise<() => Promise<number>> {
    await page.evaluate(() => {
      const scope = globalThis as unknown as { __scheduled: number }
      scope.__scheduled = 0
      const request = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (callback) => {
        scope.__scheduled += 1
        return request(callback)
      }
      const animate = Object.getOwnPropertyDescriptor(Element.prototype, 'animate')!
        .value as Element['animate']
      Element.prototype.animate = function (...args) {
        scope.__scheduled += 1
        return animate.apply(this, args)
      }
    })
    return () => page.evaluate(() => (globalThis as unknown as { __scheduled: number }).__scheduled)
  }

  async verifyAtRest(): Promise<void> {
    expect(await this.runningAnimations()).toBe(0)
    const before = await this.centres('[data-toy-body]')
    await this.page.waitForTimeout(400)
    expect(await this.centres('[data-toy-body]')).toEqual(before)
    expect(await this.runningAnimations()).toBe(0)
  }

  async verifyThemeToggleRepaints(): Promise<void> {
    const toggle = this.page.getByRole('button', { name: 'Toggle light/dark theme' })
    const before = await this.scenePaint()
    await toggle.click()
    await expect.poll(() => this.scenePaint()).not.toEqual(before)
    const after = await this.scenePaint()
    expect(after.theme).not.toBe(before.theme)
    expect(after.floor).not.toBe(before.floor)
    expect(after.rug).not.toBe(before.rug)
    expect(after.thread).not.toBe(before.thread)
  }

  async verifyToysStartInTheBox(tumbling: number): Promise<void> {
    await expect(this.labels().first()).toBeAttached()
    expect(await this.runningAnimations()).toBe(tumbling)
    await this.page.evaluate(() =>
      document.getAnimations().forEach((animation) => {
        animation.pause()
        animation.currentTime = 0
      }),
    )
    const box = (await this.page.locator('[data-toy-box="back"]').boundingBox())!
    const inBox = (at: { x: number; y: number }) =>
      at.x > box.x && at.x < box.x + box.width && at.y > box.y && at.y < box.y + box.height
    const bodies = await this.centres('[data-toy-body]')
    const labels = await this.centres('[data-toy-label]')
    for (const id of Object.keys(bodies)) {
      expect(inBox(bodies[id]!), `${id} starts in the box`).toBe(true)
      expect(inBox(labels[id]!), `${id}'s label starts in the box`).toBe(true)
    }
  }

  async verifyTumbleEndsAtRest(): Promise<void> {
    await this.page.evaluate(() =>
      document.getAnimations().forEach((animation) => {
        const { delay = 0, duration = 0 } = animation.effect!.getTiming()
        animation.pause()
        animation.currentTime = delay + Number(duration) - 1
      }),
    )
    const ending = await this.centres('[data-toy-body]')
    await this.page.evaluate(() =>
      document.getAnimations().forEach((animation) => animation.finish()),
    )
    expect(await this.runningAnimations()).toBe(0)
    const resting = await this.centres('[data-toy-body]')
    expect(Object.keys(ending)).toEqual(Object.keys(resting))
    for (const [id, at] of Object.entries(resting)) {
      expect(ending[id]!.x, `${id} ends where it rests`).toBeCloseTo(at.x, 0)
      expect(ending[id]!.y, `${id} ends where it rests`).toBeCloseTo(at.y, 0)
    }
  }
  async verifyIsShown(): Promise<void> {
    await expect(this.home()).toBeVisible()
    await expect(this.page.getByRole('heading', { name: 'home of ed' })).toBeAttached()
    await expect(this.labels().first()).toBeVisible()
    await this.waitForToysAtRest()
  }

  async verifyAppLink(name: string, href: string): Promise<void> {
    const link = this.apps().getByRole('link', { name, exact: true })
    await expect(link).toBeVisible()
    await expect(link).toBeInViewport({ ratio: 0.99 })
    await expect(link).toHaveAttribute('href', href)
  }

  async verifyComingSoonIsNotALink(name: string): Promise<void> {
    await expect(this.apps().getByText(`${name} - soon`)).toBeVisible()
    await expect(this.apps().getByRole('link', { name })).toHaveCount(0)
  }

  async verifyFallbackToyWithWorkingLink(name: string, href: string): Promise<void> {
    const link = this.apps().getByRole('link', { name, exact: true })
    await expect(link).toHaveAttribute('data-toy', 'fallback')
    await this.verifyAppLink(name, href)
    const toy = this.toyNamed(name)
    await expect(toy.locator('[data-fallback-toy]')).toBeVisible()
    await this.page.route(`${href}/**`, (route) =>
      route.fulfill({ contentType: 'text/html', body: `<h1>${name}</h1>` }),
    )
    await link.click()
    await expect(this.page).toHaveURL(`${href}/`)
  }

  async verifyToysAndLabelsKeepClear(): Promise<void> {
    await expect(this.labels().first()).toBeVisible()
    const boxes = [...(await this.boxes(this.labels())), ...(await this.boxes(this.toyBodies()))]
    const corner = [
      ...(await this.boxes(this.page.getByRole('link', { name: /^Sign in$|^Playing as / }))),
      ...(await this.boxes(this.page.getByRole('button', { name: 'homes', exact: true }))),
      ...(await this.boxes(this.page.getByRole('button', { name: 'Toggle light/dark theme' }))),
    ]
    expect(corner).toHaveLength(3)
    for (const box of boxes)
      for (const control of corner) expect(intersects(box, control)).toBe(false)
    const labels = await this.boxes(this.labels())
    for (const [i, label] of labels.entries())
      for (const other of labels.slice(i + 1)) expect(intersects(label, other)).toBe(false)
  }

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

  private runningAnimations(): Promise<number> {
    return this.home().evaluate(
      (home) =>
        home
          .getAnimations({ subtree: true })
          .filter((animation) => animation.playState !== 'finished').length,
    )
  }

  private async waitForToysAtRest(): Promise<void> {
    await expect.poll(() => this.runningAnimations(), { timeout: 5000 }).toBe(0)
  }

  private centres(selector: string): Promise<Centres> {
    return this.home().evaluate((home, selector) => {
      const centres: Record<string, { x: number; y: number }> = {}
      for (const toy of home.querySelectorAll<HTMLElement>('[data-app-id]')) {
        const rect = toy.querySelector(selector)!.getBoundingClientRect()
        centres[toy.dataset.appId!] = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
      }
      return centres
    }, selector)
  }

  private scenePaint(): Promise<{ theme: string; floor: string; rug: string; thread: string }> {
    return this.home().evaluate((home) => {
      const paint = (selector: string, property: string) =>
        getComputedStyle(home.querySelector(selector)!).getPropertyValue(property)
      return {
        theme: home.dataset.theme ?? '',
        floor: paint('[data-scene="floor"]', 'background-color'),
        rug: paint('[data-scene="rug"]', 'background-image'),
        thread: paint('[data-scene="stitch"] text', 'fill'),
      }
    })
  }

  private toyNamed(name: string): Locator {
    return this.apps()
      .locator('[data-app-id]')
      .filter({ has: this.page.getByRole('link', { name, exact: true }) })
  }

  private async boxes(locator: Locator): Promise<Box[]> {
    return Promise.all((await locator.all()).map(async (each) => (await each.boundingBox())!))
  }

  private home(): Locator {
    return this.page.locator('[data-home="toybox"]')
  }

  private apps(): Locator {
    return this.home().getByRole('navigation', { name: 'apps' })
  }

  private labels(): Locator {
    return this.apps().locator('[data-toy-label]')
  }

  private toyBodies(): Locator {
    return this.apps().locator('[data-toy-body]')
  }
}
