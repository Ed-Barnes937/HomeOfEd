import { profileInitial } from '@hoe/accounts'
import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'
import type { Locator, Page } from '@playwright/test'

import type { AppEntry } from '../pages/appRegistry.ts'
import { EXTRA_APPS_KEY, HOME_CHOSEN_KEY, LAST_OPENED_KEY } from './homeFixture.ts'

/** What one preview canvas is showing: how much is painted, and what. */
type PreviewSignature = { painted: number; checksum: number }

const HOME_CHUNK = /SandboxHome.*\.js/

interface HeldBackChunk {
  release(): void
  verifyRequested(times: number): Promise<void>
}

export class HomePagePom extends BasePage {
  /** Before mounting: the home's chunk is counted when asked for and answers only on release(). */
  static async givenHomeChunkHeldBack(page: Page): Promise<HeldBackChunk> {
    let requests = 0
    let release = (): void => undefined
    const released = new Promise<void>((resolve) => (release = resolve))
    await page.route(HOME_CHUNK, async (route) => {
      requests += 1
      await released
      await route.continue()
    })
    return {
      release,
      verifyRequested: (times) => expect.poll(() => requests).toBe(times),
    }
  }

  /** Before mounting: what the visitor saved on an earlier visit. */
  static async givenSavedHome(page: Page, home: string): Promise<void> {
    await page.evaluate(
      ({ key, value }) => {
        ;(globalThis as unknown as Record<string, unknown>)[key] = value
      },
      { key: HOME_CHOSEN_KEY, value: home },
    )
  }

  static async givenOpenedDaysAgo(page: Page, app: AppEntry, days: number): Promise<void> {
    await page.evaluate(
      ({ key, id, daysAgo }) => {
        ;(globalThis as unknown as Record<string, unknown>)[key] = {
          [id]: Date.now() - daysAgo * 24 * 60 * 60 * 1000,
        }
      },
      { key: LAST_OPENED_KEY, id: app.id, daysAgo: days },
    )
  }

  static async givenAnotherApp(page: Page, app: AppEntry): Promise<void> {
    await page.evaluate(
      ({ key, value }) => {
        const globals = globalThis as unknown as Record<string, unknown[] | undefined>
        globals[key] = [...(globals[key] ?? []), value]
      },
      { key: EXTRA_APPS_KEY, value: app },
    )
  }

  /** Before clicking: links record the click but stay on the page, so the session carries on. */
  static async givenLinksStayOnThePage(page: Page): Promise<void> {
    await page.evaluate(() => document.addEventListener('click', (event) => event.preventDefault()))
  }

  static collectPageErrors(page: Page): Error[] {
    const errors: Error[] = []
    page.on('pageerror', (error) => errors.push(error))
    return errors
  }

  /** While the chunk loads: the paper and the chip, and no home. */
  async verifyOnlyTheShellIsShown(): Promise<void> {
    await expect(this.page.getByRole('link', { name: 'Sign in', exact: true })).toBeVisible()
    await expect(this.page.getByRole('heading', { name: 'home of ed' })).toHaveCount(0)
    await expect(this.page.locator('canvas')).toHaveCount(0)
  }

  async verifyPolishHomeIsShown(): Promise<void> {
    await expect(this.page.locator('[data-home="polish"]')).toBeVisible()
  }

  async followLinkTo(app: AppEntry): Promise<void> {
    await this.page.locator(`a[href="${app.href}"]:visible`).first().click()
  }

  async followPlayLinkTo(app: AppEntry): Promise<void> {
    await this.page.getByRole('link', { name: `Play ${app.name}` }).click()
  }

  async followLinkInNewTabTo(app: AppEntry): Promise<void> {
    await this.page.locator(`a[href="${app.href}"]:visible`).first().click({ button: 'middle' })
  }

  async openHomePicker(): Promise<void> {
    await this.homesButton().click()
    await expect(this.homeSheet()).toBeVisible()
  }

  async chooseHome(name: string): Promise<void> {
    await this.homeOption(name).click()
  }

  async verifyHomeIsShown(id: string): Promise<void> {
    await expect(this.page.locator(`[data-home="${id}"]`)).toBeVisible()
    await expect(this.page.locator('[data-home]')).toHaveCount(1)
  }

  async markThePageAsLoaded(): Promise<void> {
    await this.page.evaluate(() => {
      ;(window as unknown as Record<string, unknown>).__noReload = true
    })
  }

  async verifyPageWasNotReloaded(): Promise<void> {
    expect(
      await this.page.evaluate(() => (window as unknown as Record<string, unknown>).__noReload),
    ).toBe(true)
  }

  async goBackInHistory(): Promise<void> {
    await this.page.goBack()
  }

  async verifyHomeIsMarked(name: string): Promise<void> {
    await expect(this.homeOption(name)).toHaveAttribute('aria-checked', 'true')
    await expect(this.homeSheet().getByRole('radio', { checked: true })).toHaveCount(1)
  }

  async verifyHomeOptionsAre(names: string[]): Promise<void> {
    await expect(this.homeSheet().getByRole('radio')).toHaveText(names)
  }

  async focusHomesButton(): Promise<void> {
    await this.homesButton().focus()
  }

  async verifyHomesButtonHasFocus(): Promise<void> {
    await expect(this.homesButton()).toBeFocused()
  }

  async verifyHomeOptionHasFocus(name: string): Promise<void> {
    await expect(this.homeOption(name)).toBeFocused()
  }

  async verifyHomeSheetIsClosed(): Promise<void> {
    await expect(this.homeSheet()).toHaveCount(0)
  }

  async verifyHomeOptionsAreTouchSized(): Promise<void> {
    for (const option of await this.homeSheet().getByRole('radio').all()) {
      const box = (await option.boundingBox())!
      expect(box.width).toBeGreaterThanOrEqual(44)
      expect(box.height).toBeGreaterThanOrEqual(44)
    }
  }

  async verifyHomeSheetAnimates(animates: boolean): Promise<void> {
    const name = await this.homeSheet().evaluate((el) => getComputedStyle(el).animationName)
    expect(name === 'none').toBe(!animates)
  }

  async verifyCornerControlsAreClear(): Promise<void> {
    const button = (await this.homesButton().boundingBox())!
    const chip = (await this.cornerChip().boundingBox())!
    const viewport = this.page.viewportSize()!
    for (const box of [button, chip]) {
      expect(box.height).toBeGreaterThanOrEqual(44)
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
    }
    const [left, right] = button.x < chip.x ? [button, chip] : [chip, button]
    expect(left.x + left.width).toBeLessThan(right.x)
  }

  async verifyCornerControlsCoverNeitherWordmarkNorToggle(): Promise<void> {
    const beneath = [
      this.page.getByRole('heading', { name: 'home of ed' }),
      this.page.getByRole('button', { name: 'Toggle light/dark theme' }),
    ]
    await this.verifyCornerControlsCover(beneath)
  }

  async verifyCornerControlsCoverNoLink(): Promise<void> {
    const links = await this.page.locator('[data-home] a[href]').all()
    expect(links.length).toBeGreaterThan(0)
    await this.verifyCornerControlsCover(links)
  }

  private async verifyCornerControlsCover(beneath: Locator[]): Promise<void> {
    const corner = [await this.homesButton().boundingBox(), await this.cornerChip().boundingBox()]
    for (const locator of beneath) {
      const box = await locator.boundingBox()
      if (box === null) continue
      for (const control of corner) {
        const overlaps =
          control!.x < box.x + box.width &&
          box.x < control!.x + control!.width &&
          control!.y < box.y + box.height &&
          box.y < control!.y + control!.height
        expect(overlaps).toBe(false)
      }
    }
  }

  private cornerChip(): Locator {
    return this.page.getByRole('link', { name: /^(Playing as .*\. Switch player|Sign in)$/ })
  }

  private homesButton(): Locator {
    return this.page.getByRole('button', { name: 'homes', exact: true })
  }

  private homeSheet(): Locator {
    return this.page.getByRole('dialog', { name: 'Choose a home' })
  }

  private homeOption(name: string): Locator {
    return this.homeSheet().getByRole('radio', { name, exact: true })
  }

  async verifyIsShown(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'home of ed' })).toBeVisible()
    await expect(this.page.getByText('A quiet corner, full of little ideas')).toBeVisible()
  }

  // The chip sits outside the apps nav, so it can never be mistaken for a card.
  async verifyWhosPlayingChip(name: string): Promise<void> {
    const chip = this.page.getByRole('link', { name, exact: true })
    await expect(chip).toBeVisible()
    await expect(chip).toHaveAttribute('href', '/account')
    await expect(
      this.page.getByRole('navigation', { name: 'apps' }).getByRole('link', { name }),
    ).toHaveCount(0)
  }

  async openWhosPlayingChip(name: string): Promise<void> {
    await this.page.getByRole('link', { name, exact: true }).click()
  }

  /** The avatar circle: the initial is all it shows, so its name says who and what it does. */
  async verifyPlayerCircle(name: string): Promise<void> {
    const circle = this.playerCircle(name)
    await expect(circle).toHaveText(profileInitial(name))
    await expect(circle).toHaveAttribute('href', '/account')
    await expect(this.page.getByText(/playing as/i)).toHaveCount(0)
    await expect(
      this.page
        .getByRole('navigation', { name: 'apps' })
        .getByRole('link', { name: /^Playing as / }),
    ).toHaveCount(0)
  }

  async openPlayerCircle(name: string): Promise<void> {
    await this.playerCircle(name).click()
  }

  /** A 44px target in the top band, right of the theme toggle and clear of the wordmark. */
  async verifyPlayerCircleSitsTopRight(): Promise<void> {
    const circle = (await this.anyPlayerCircle().boundingBox())!
    const toggle = (await this.page
      .getByRole('button', { name: 'Toggle light/dark theme' })
      .boundingBox())!
    const wordmark = (await this.page.getByRole('heading', { name: 'home of ed' }).boundingBox())!
    expect(circle.width).toBeGreaterThanOrEqual(44)
    expect(circle.height).toBeGreaterThanOrEqual(44)
    expect(circle.x).toBeGreaterThan(toggle.x + toggle.width)
    expect(circle.y + circle.height).toBeLessThan(wordmark.y)
  }

  private playerCircle(name: string): Locator {
    return this.page.getByRole('link', { name: `Playing as ${name}. Switch player`, exact: true })
  }

  private anyPlayerCircle(): Locator {
    return this.page.getByRole('link', { name: /^Playing as .*\. Switch player$/ })
  }

  /** What the browser fires when back restores this page from the back-forward cache. */
  async returnFromBackForwardCache(): Promise<void> {
    await this.page.evaluate(() =>
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
    )
  }

  async verifyOnAccountPage(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Account', exact: true })).toBeVisible()
  }

  async verifyBoidsLink(): Promise<void> {
    await expect(this.page.getByRole('link', { name: 'Boids' })).toHaveAttribute(
      'href',
      'https://boids.homeofed.com',
    )
  }

  async verifyFridgeLink(): Promise<void> {
    await expect(this.page.getByRole('link', { name: 'fridge magnets' })).toHaveAttribute(
      'href',
      'https://fridge.homeofed.com',
    )
  }

  async verifyWotdLink(): Promise<void> {
    await expect(this.page.getByRole('link', { name: 'WOTD' })).toHaveAttribute(
      'href',
      'https://wotd.homeofed.com',
    )
  }

  async verifyEspyLink(): Promise<void> {
    await expect(this.page.getByRole('link', { name: 'espy' })).toHaveAttribute(
      'href',
      'https://espy.homeofed.com',
    )
  }

  async verifyKaresansuiLink(): Promise<void> {
    await expect(this.page.getByRole('link', { name: 'karesansui' })).toHaveAttribute(
      'href',
      'https://karesansui.homeofed.com',
    )
  }

  async verifyHeigIsComingSoon(): Promise<void> {
    await expect(this.page.getByText('HEIG')).toBeVisible()
    await expect(this.page.getByRole('link', { name: 'HEIG' })).toHaveCount(0)
  }

  async verifyBoopLink(): Promise<void> {
    await expect(this.page.getByRole('link', { name: 'boop' })).toHaveAttribute(
      'href',
      'https://boop.homeofed.com',
    )
    await expect(this.page.getByText('Coming soon')).toHaveCount(0)
  }

  async verifyArmouryLink(): Promise<void> {
    await expect(this.page.getByRole('link', { name: 'Armoury' })).toHaveAttribute(
      'href',
      'https://armoury.homeofed.com',
    )
  }

  async verifyFleetLink(): Promise<void> {
    await expect(this.page.getByRole('link', { name: 'Fleet' })).toHaveAttribute(
      'href',
      'https://fleet.homeofed.com',
    )
  }

  async verifyBoingLink(): Promise<void> {
    await expect(this.page.getByRole('link', { name: 'boing' })).toHaveAttribute(
      'href',
      'https://boing.homeofed.com',
    )
  }

  async verifySiltLink(): Promise<void> {
    await expect(this.page.getByRole('link', { name: 'Silt' })).toHaveAttribute(
      'href',
      'https://silt.homeofed.com',
    )
    // HEIG is now the only card still to come.
    await expect(this.page.getByText('SOON')).toHaveCount(1)
  }

  // The pills sit inside the card, so they are part of the link's accessible
  // name — scope to the card first, then look for the exact pill text.
  async verifyCardShowsNewPill(app: string): Promise<void> {
    const card = this.page.getByRole('link', { name: app })
    await expect(card.getByText('New', { exact: true })).toBeVisible()
    await expect(card.getByText('Updated', { exact: true })).toHaveCount(0)
  }

  async verifyCardShowsUpdatedPill(app: string): Promise<void> {
    const card = this.page.getByRole('link', { name: app })
    await expect(card.getByText('Updated', { exact: true })).toBeVisible()
    await expect(card.getByText('New', { exact: true })).toHaveCount(0)
  }

  async verifyNoCardShowsAPill(): Promise<void> {
    await expect(this.page.getByText('New', { exact: true })).toHaveCount(0)
    await expect(this.page.getByText('Updated', { exact: true })).toHaveCount(0)
  }

  // Each app is a gallery card with a live <canvas> preview — one per app.
  async verifyPreviewsRender(): Promise<void> {
    await expect(this.page.locator('canvas')).toHaveCount(11)
  }

  /**
   * Under `prefers-reduced-motion: reduce` every preview must show one
   * representative frame: painted (not a blank card) and unchanged when
   * sampled again a few hundred ms later.
   */
  async verifyPreviewsAreStaticAndPainted(): Promise<void> {
    const [before, after] = await this.sampleTwice()
    expect(after).toEqual(before)
  }

  /** Without the preference the rAF loops still run, so a card keeps changing. */
  async verifyPreviewsAnimate(): Promise<void> {
    const [before, after] = await this.sampleTwice()
    expect(after).not.toEqual(before)
  }

  /** One card's frames keep changing, so it is a loop and not a single drawing. */
  async verifyPreviewAnimates(kind: string): Promise<void> {
    await this.waitForPaintedPreviews()
    const index = await this.page
      .locator('canvas[data-kind]')
      .evaluateAll((canvases, k) => canvases.findIndex((cv) => cv.dataset.kind === k), kind)
    const first = (await this.previewSignatures())[index]
    await expect
      .poll(async () => (await this.previewSignatures())[index], { timeout: 5000 })
      .not.toEqual(first)
  }

  /**
   * A theme toggle recolours the static frame; otherwise a reduce-motion
   * viewer would be left with a preview drawn for the other theme.
   */
  async verifyStaticPreviewsRepaintOnThemeChange(): Promise<void> {
    await this.waitForPaintedPreviews()
    const before = await this.previewSignatures()
    await this.page.getByRole('button', { name: 'Toggle light/dark theme' }).click()
    await expect
      .poll(async () => (await this.previewSignatures()).map((s) => s.checksum))
      .not.toEqual(before.map((s) => s.checksum))
    const repainted = await this.previewSignatures()
    expect(repainted.every((s) => s.painted > 0)).toBe(true)
    // ...and it is one repaint, not the loop starting up.
    await this.page.waitForTimeout(400)
    expect(await this.previewSignatures()).toEqual(repainted)
  }

  /** Every preview, sampled twice far enough apart for a loop to have moved. */
  private async sampleTwice(): Promise<[PreviewSignature[], PreviewSignature[]]> {
    await this.waitForPaintedPreviews()
    const before = await this.previewSignatures()
    await this.page.waitForTimeout(400)
    return [before, await this.previewSignatures()]
  }

  private async waitForPaintedPreviews(): Promise<void> {
    await expect(this.page.locator('canvas[data-kind]')).toHaveCount(11)
    // A still card repaints once when Space Grotesk arrives, so let the font
    // settle before sampling: that repaint is not the animation under test.
    await this.page.evaluate(() => document.fonts.ready.then(() => undefined))
    await expect
      .poll(async () => (await this.previewSignatures()).filter((s) => s.painted > 0).length)
      .toBe(11)
  }

  /**
   * A cheap per-canvas fingerprint of the painted pixels: enough to tell
   * "nothing was drawn" from "drawn", and one frame from the next.
   */
  private previewSignatures(): Promise<PreviewSignature[]> {
    return this.page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLCanvasElement>('canvas[data-kind]')).map((cv) => {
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

  async verifyCardCount(count: number): Promise<void> {
    await expect(this.cards()).toHaveCount(count)
  }

  async verifyRailCount(text: string): Promise<void> {
    await expect(
      this.page.getByRole('navigation', { name: 'apps' }).getByText(text, { exact: true }),
    ).toBeVisible()
  }

  async verifyAppLink(name: string, href: string): Promise<void> {
    await expect(this.page.getByRole('link', { name })).toHaveAttribute('href', href)
  }

  async verifyPreviewsDrawAtTheirDesignedScale(): Promise<void> {
    await this.waitForPaintedPreviews()
    await expect(async () => {
      const canvases = await this.page.locator('canvas[data-kind]').evaluateAll((all) =>
        all.map((cv) => {
          const canvas = cv as HTMLCanvasElement
          const zoom = Number(canvas.dataset.zoom) || 1
          const dpr = Math.min(window.devicePixelRatio || 1, 2)
          return {
            logicalWidth: canvas.clientWidth / zoom,
            logicalHeight: canvas.clientHeight / zoom,
            sharp: Math.abs(canvas.width - canvas.clientWidth * dpr) <= 1,
          }
        }),
      )
      for (const canvas of canvases) {
        expect(canvas.logicalWidth).toBeGreaterThanOrEqual(160)
        expect(canvas.logicalWidth).toBeLessThanOrEqual(300)
        expect(canvas.logicalHeight).toBeGreaterThanOrEqual(90)
        expect(canvas.logicalHeight).toBeLessThanOrEqual(140)
        expect(canvas.sharp).toBe(true)
      }
    }).toPass({ timeout: 3000 })
  }

  async verifyRailColumns(columns: number): Promise<void> {
    const lefts = await this.cards().evaluateAll((cards) =>
      cards.map((card) => Math.round(card.getBoundingClientRect().left)),
    )
    expect(new Set(lefts).size).toBe(columns)
  }

  async verifyRailRows(rows: number): Promise<void> {
    const tops = await this.cards().evaluateAll((cards) =>
      cards.map((card) => Math.round(card.getBoundingClientRect().top)),
    )
    expect(new Set(tops).size).toBe(rows)
  }

  async verifyEveryCardFitsWithNothingScrolling(): Promise<void> {
    const viewport = this.page.viewportSize()!
    const boxes = await this.cards().evaluateAll((cards) =>
      cards.map((card) => card.getBoundingClientRect().toJSON() as DOMRect),
    )
    for (const box of boxes) {
      expect(box.top).toBeGreaterThanOrEqual(0)
      expect(box.left).toBeGreaterThanOrEqual(0)
      expect(box.bottom).toBeLessThanOrEqual(viewport.height)
      expect(box.right).toBeLessThanOrEqual(viewport.width)
    }
    const scrollers = await this.page.evaluate(() => {
      const root = document.scrollingElement!
      const found: string[] = []
      if (root.scrollHeight > root.clientHeight || root.scrollWidth > root.clientWidth) {
        found.push('the page')
      }
      const scrolls = (overflow: string): boolean => overflow === 'auto' || overflow === 'scroll'
      for (const el of Array.from(document.body.querySelectorAll<HTMLElement>('*'))) {
        const style = getComputedStyle(el)
        const overflowsY = scrolls(style.overflowY) && el.scrollHeight > el.clientHeight
        const overflowsX = scrolls(style.overflowX) && el.scrollWidth > el.clientWidth
        if (overflowsY || overflowsX) found.push(el.outerHTML.slice(0, 80))
      }
      return found
    })
    expect(scrollers).toEqual([])
  }

  async verifyNoHorizontalOverflow(): Promise<void> {
    const width = this.page.viewportSize()!.width
    const scrollWidth = await this.page.evaluate(() => document.scrollingElement!.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(width)
    const rights = await this.cards().evaluateAll((cards) =>
      cards.map((card) => card.getBoundingClientRect().right),
    )
    for (const right of rights) expect(right).toBeLessThanOrEqual(width)
  }

  private cards(): Locator {
    return this.page.getByRole('navigation', { name: 'apps' }).locator('[data-app]')
  }

  // On a short, narrow phone the bottom-anchored stack can exceed the viewport;
  // the page must scroll so the wordmark stays reachable (not clipped away by
  // the desktop `overflow: hidden`).
  async verifyWordmarkReachableOnNarrowViewport(): Promise<void> {
    await this.page.setViewportSize({ width: 360, height: 480 })
    const overflowY = await this.page
      .locator('[data-home]')
      .evaluate((el) => getComputedStyle(el).overflowY)
    expect(overflowY).not.toBe('hidden')
    const wordmark = this.page.getByRole('heading', { name: 'home of ed' })
    await wordmark.scrollIntoViewIfNeeded()
    await expect(wordmark).toBeInViewport()
  }
}
