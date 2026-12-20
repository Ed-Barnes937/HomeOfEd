import { expect } from '@playwright/experimental-ct-react'
import type { Locator, Page } from '@playwright/test'

import type { AppEntry } from '../pages/appRegistry.ts'

type CanvasSignature = { painted: number; checksum: number }

export class ConsolePom {
  constructor(private readonly page: Page) {}

  static async countScheduled(
    page: Page,
  ): Promise<() => Promise<{ frames: number; intervals: number }>> {
    await page.evaluate(() => {
      const scope = globalThis as unknown as { __scheduled: { frames: number; intervals: number } }
      scope.__scheduled = { frames: 0, intervals: 0 }
      const request = window.requestAnimationFrame.bind(window)
      const every = window.setInterval.bind(window)
      window.requestAnimationFrame = (callback) => {
        scope.__scheduled.frames += 1
        return request(callback)
      }
      window.setInterval = ((...args: Parameters<typeof setInterval>) => {
        scope.__scheduled.intervals += 1
        return every(...args)
      }) as typeof setInterval
    })
    return () =>
      page.evaluate(
        () =>
          (globalThis as unknown as { __scheduled: { frames: number; intervals: number } })
            .__scheduled,
      )
  }

  static async countScrollIntoView(page: Page): Promise<() => Promise<number>> {
    await page.evaluate(() => {
      const scope = globalThis as unknown as { __scrollIntoViewCalls: number }
      scope.__scrollIntoViewCalls = 0
      const scrollIntoView = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollIntoView')!
        .value as Element['scrollIntoView']
      Element.prototype.scrollIntoView = function (this: Element, ...args) {
        scope.__scrollIntoViewCalls += 1
        scrollIntoView.apply(this, args)
      }
    })
    return () =>
      page.evaluate(
        () => (globalThis as unknown as { __scrollIntoViewCalls: number }).__scrollIntoViewCalls,
      )
  }

  async verifyIsShown(): Promise<void> {
    await expect(this.home()).toBeVisible()
    await expect(this.tiles().first()).toBeVisible()
  }

  async verifyFocused(app: AppEntry): Promise<void> {
    await expect(this.focusedTile()).toHaveAttribute('data-app', app.id)
    await expect(this.hero().getByRole('heading', { name: app.name, exact: true })).toBeVisible()
  }

  async verifyTileOrder(apps: readonly AppEntry[]): Promise<void> {
    await expect(this.tiles()).toHaveCount(apps.length)
    for (const [i, app] of apps.entries()) {
      await expect(this.tiles().nth(i)).toHaveAttribute('data-app', app.id)
    }
  }

  async verifyCarryOn(text: string): Promise<void> {
    await expect(this.hero().getByText(/^Carry on/)).toHaveText(text)
  }

  async verifyHeroClearOfTheTileRow(): Promise<void> {
    await expect(async () => {
      const row = (await this.row().boundingBox())!
      const window = (await this.hero().locator('[data-hero-window]').boundingBox())!
      expect(window.height).toBeGreaterThan(200)
      for (const part of [this.hero().getByRole('heading'), this.hero().getByText(/^Carry on/)]) {
        const box = (await part.boundingBox())!
        expect(box.y + box.height).toBeLessThanOrEqual(row.y + 1)
      }
    }).toPass()
  }

  async verifyNoCarryOn(): Promise<void> {
    await expect(this.hero().getByText(/^Carry on/)).toHaveCount(0)
  }

  async releaseKeyboardFocusToTheHome(): Promise<void> {
    await this.page.evaluate(() => (document.activeElement as HTMLElement).blur())
  }

  async press(key: string): Promise<void> {
    await this.page.keyboard.press(key)
  }

  async tapTile(app: AppEntry): Promise<void> {
    await this.tile(app).click()
  }

  async tapHero(): Promise<void> {
    await this.hero().locator('[data-hero-window]').click()
  }

  async turnWheelOverRow(deltaY: number): Promise<void> {
    const box = (await this.row().boundingBox())!
    await this.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await this.page.mouse.wheel(0, deltaY)
  }

  async swipeRowLeft(distance: number): Promise<void> {
    const box = (await this.row().boundingBox())!
    const session = await this.page.context().newCDPSession(this.page)
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    const steps = 12
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y }],
    })
    for (let step = 1; step <= steps; step++) {
      await this.page.waitForTimeout(16)
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: x - (distance * step) / steps, y }],
      })
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await session.detach()
  }

  async verifyRowStaysPutWithTheFocusedTileWhole(): Promise<void> {
    await this.waitForRowToSettle()
    const { scrolled, whole } = await this.row().evaluate((row) => {
      const box = row.getBoundingClientRect()
      const tile = row.querySelector('[aria-current="true"]')!.getBoundingClientRect()
      return { scrolled: row.scrollLeft, whole: tile.left >= box.left && tile.right <= box.right }
    })
    expect(whole, 'the focused tile shown whole').toBe(true)
    expect(scrolled, 'how far the row has scrolled').toBe(0)
  }

  async verifyFocusMovedPastTheFirstTile(apps: readonly AppEntry[]): Promise<void> {
    await expect(this.focusedTile()).not.toHaveAttribute('data-app', apps[0]!.id)
  }

  async verifyFocusedTileIsCentred(): Promise<void> {
    await expect(async () => {
      const row = (await this.row().boundingBox())!
      const tile = (await this.focusedTile().boundingBox())!
      const offset = tile.x + tile.width / 2 - (row.x + row.width / 2)
      expect(Math.abs(offset)).toBeLessThan(tile.width / 2)
    }).toPass()
  }

  async verifyEveryReleasedAppIsALink(apps: readonly AppEntry[]): Promise<void> {
    for (const app of apps.filter((entry) => entry.href !== null)) {
      const link = this.home().getByRole('link', { name: app.name, exact: true })
      await expect(link).toHaveAttribute('href', app.href!)
      await expect(link, `${app.name} is in the tab order`).toHaveJSProperty('tabIndex', 0)
    }
  }

  async verifyUnreleasedAppIsPresentButNoLink(app: AppEntry): Promise<void> {
    await expect(this.row().getByText(app.name, { exact: true })).toBeVisible()
    await expect(this.home().getByRole('link', { name: new RegExp(app.name) })).toHaveCount(0)
  }

  async verifyHeroPlays(app: AppEntry): Promise<void> {
    await expect(this.hero().getByText(app.blurb, { exact: true })).toBeAttached()
    await expect(this.hero().getByRole('link', { name: `Play ${app.name}` })).toHaveAttribute(
      'href',
      app.href!,
    )
    await expect(this.hero().locator('[data-hero-window] canvas')).toBeVisible()
  }

  async verifyHeroNameFits(): Promise<void> {
    const name = this.hero().getByRole('heading')
    await expect(async () => {
      const box = await name.evaluate((el) => ({
        overflow: el.scrollWidth - el.clientWidth,
        lines: el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).fontSize),
      }))
      expect(box.overflow).toBeLessThanOrEqual(1)
      expect(box.lines).toBeLessThanOrEqual(2)
    }).toPass()
  }

  async verifyScreenColourIsItsOwn(apps: readonly AppEntry[]): Promise<void> {
    const own = await this.screenColour()
    expect(own).not.toBe('rgba(0, 0, 0, 0)')
    await this.press('Home')
    for (const [i, app] of apps.slice(0, -1).entries()) {
      if (i > 0) await this.press('ArrowRight')
      await this.verifyFocused(app)
      expect(await this.screenColour(), app.name).not.toBe(own)
    }
  }

  async verifyBlurbReadsClearlyOnEveryScreen(apps: readonly AppEntry[]): Promise<void> {
    await this.press('Home')
    for (const [i, app] of apps.entries()) {
      if (i > 0) await this.press('ArrowRight')
      await this.verifyFocused(app)
      await expect(async () => {
        const { ratio, colours } = await this.blurbContrast()
        expect(ratio, `${app.name}: ${colours}`).toBeGreaterThanOrEqual(4.5)
      }).toPass({ timeout: 3000 })
    }
  }

  async toggleTheme(): Promise<void> {
    await this.page.getByRole('button', { name: 'Toggle light/dark theme' }).click()
  }

  private blurbContrast(): Promise<{ ratio: number; colours: string }> {
    return this.home().evaluate((home) => {
      const solid = (css: string): number[] => {
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 1
        const ctx = canvas.getContext('2d')!
        ctx.fillStyle = css
        ctx.fillRect(0, 0, 1, 1)
        return Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3), (v) => v / 255)
      }
      const luminance = (css: string): number => {
        const [r, g, b] = solid(css).map((c) =>
          c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
        )
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
      }
      const blurb = home.querySelector('[data-hero] h1 + p')!
      const screen = home.querySelector('[data-skin][data-on]')!
      const ink = getComputedStyle(blurb).color
      const paper = getComputedStyle(screen).backgroundColor
      const [hi, lo] = [luminance(ink), luminance(paper)].sort((a, b) => b - a)
      return { ratio: (hi! + 0.05) / (lo! + 0.05), colours: `${ink} on ${paper}` }
    })
  }

  async verifyHeroIsAsleep(app: AppEntry): Promise<void> {
    await expect(this.hero().getByText("Shh... it's asleep")).toBeVisible()
    await expect(this.hero().getByText(app.blurb, { exact: true })).toBeAttached()
    await expect(this.hero().getByText('Soon', { exact: true })).toBeVisible()
    await expect(this.hero().getByRole('link')).toHaveCount(0)
  }

  async verifyTileWearsPill(app: AppEntry, pill: 'New' | 'Updated'): Promise<void> {
    await expect(this.tile(app).getByText(pill, { exact: true })).toBeVisible()
    const other = pill === 'New' ? 'Updated' : 'New'
    await expect(this.tile(app).getByText(other, { exact: true })).toHaveCount(0)
  }

  async verifyNothingAnimates(): Promise<void> {
    const running = await this.page.evaluate(() =>
      document.getAnimations().map((animation) => (animation.effect as KeyframeEffect).target),
    )
    expect(running).toEqual([])
  }

  async verifyRowJumpsStraightToFocus(key: string): Promise<void> {
    await this.row().evaluate((row) => {
      const scope = globalThis as unknown as { __rowLefts: number[] }
      scope.__rowLefts = []
      row.addEventListener('scroll', () => scope.__rowLefts.push(Math.round(row.scrollLeft)))
    })
    await this.press(key)
    await this.page.waitForTimeout(600)
    const lefts = await this.page.evaluate(
      () => (globalThis as unknown as { __rowLefts: number[] }).__rowLefts,
    )
    expect(lefts.length).toBeGreaterThan(0)
    expect(new Set(lefts).size).toBe(1)
  }

  async verifyPreviewsSettledAndPainted(): Promise<void> {
    await this.waitForPaintedPreviews()
    const before = await this.canvasSignatures()
    await this.page.waitForTimeout(400)
    expect(await this.canvasSignatures()).toEqual(before)
  }

  async verifyThemeToggleRepaints(): Promise<void> {
    await this.waitForPaintedPreviews()
    const before = await this.canvasSignatures()
    await this.page.getByRole('button', { name: 'Toggle light/dark theme' }).click()
    await expect
      .poll(async () => (await this.canvasSignatures()).map((s) => s.checksum))
      .not.toEqual(before.map((s) => s.checksum))
    const repainted = await this.canvasSignatures()
    await this.page.waitForTimeout(400)
    expect(await this.canvasSignatures()).toEqual(repainted)
  }

  async verifyHeroPreviewMoves(): Promise<void> {
    await this.waitForPaintedPreviews()
    const hero = async () => (await this.canvasSignatures(this.hero()))[0]
    const before = await hero()
    await expect.poll(hero, { timeout: 5000 }).not.toEqual(before)
  }

  async verifyScreenCrossfades(): Promise<void> {
    await expect
      .poll(() =>
        this.page.evaluate(() =>
          document
            .getAnimations()
            .some(
              (animation) =>
                animation instanceof CSSTransition && animation.transitionProperty === 'opacity',
            ),
        ),
      )
      .toBe(true)
  }

  private async waitForRowToSettle(): Promise<void> {
    const samples: number[] = []
    await expect
      .poll(
        async () => {
          samples.push(await this.row().evaluate((row) => row.scrollLeft))
          return samples.length >= 4 && new Set(samples.slice(-4)).size === 1
        },
        { intervals: [100] },
      )
      .toBe(true)
  }

  private async waitForPaintedPreviews(): Promise<void> {
    await this.page.evaluate(() => document.fonts.ready.then(() => undefined))
    await expect(async () => {
      const signatures = await this.canvasSignatures()
      expect(signatures.length).toBeGreaterThan(1)
      expect(signatures.every((s) => s.painted > 0)).toBe(true)
    }).toPass()
  }

  private canvasSignatures(within: Locator = this.home()): Promise<CanvasSignature[]> {
    return within.evaluate((root) =>
      Array.from(root.querySelectorAll<HTMLCanvasElement>('canvas[data-kind]')).map((cv) => {
        const ctx = cv.getContext('2d')
        if (!ctx || cv.width === 0 || cv.height === 0) return { painted: 0, checksum: 0 }
        const { data } = ctx.getImageData(0, 0, cv.width, cv.height)
        let painted = 0
        let checksum = 0
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] === 0) continue
          painted++
          const px = data[i]! + data[i + 1]! * 3 + data[i + 2]! * 7 + data[i + 3]! * 11
          checksum = (checksum * 31 + px * (i + 1)) % 2147483647
        }
        return { painted, checksum }
      }),
    )
  }

  private screenColour(): Promise<string> {
    return this.home()
      .locator('[data-skin][data-on]')
      .evaluate((el) => getComputedStyle(el).backgroundColor)
  }

  async givenAppPagesAnswer(apps: readonly AppEntry[]): Promise<void> {
    for (const app of apps.filter((entry) => entry.href !== null)) {
      await this.page.route(`${app.href}/**`, (route) =>
        route.fulfill({ contentType: 'text/html', body: `<h1>${app.name}</h1>` }),
      )
    }
  }

  async verifyOpened(app: AppEntry): Promise<void> {
    await expect(this.page).toHaveURL(`${app.href}/`)
  }

  async verifyStillHome(): Promise<void> {
    await this.page.waitForTimeout(300)
    await expect(this.home()).toBeVisible()
  }

  private home(): Locator {
    return this.page.locator('[data-home="console"]')
  }

  private hero(): Locator {
    return this.home().locator('[data-hero]')
  }

  private row(): Locator {
    return this.home().getByRole('navigation', { name: 'apps' })
  }

  private tiles(): Locator {
    return this.row().locator('[data-app]')
  }

  private tile(app: AppEntry): Locator {
    return this.row().locator(`[data-app="${app.id}"]`)
  }

  private focusedTile(): Locator {
    return this.row().locator('[data-app][aria-current="true"]')
  }
}
