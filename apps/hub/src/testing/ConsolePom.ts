import { expect } from '@playwright/experimental-ct-react'
import type { Locator, Page } from '@playwright/test'

import type { AppEntry } from '../pages/appRegistry.ts'

export class ConsolePom {
  constructor(private readonly page: Page) {}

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
    await session.send('Input.synthesizeScrollGesture', {
      x: Math.round(box.x + box.width / 2),
      y: Math.round(box.y + box.height / 2),
      xDistance: -distance,
      yDistance: 0,
      speed: 1200,
      gestureSourceType: 'touch',
    })
    await session.detach()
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
    }
  }

  async verifyUnreleasedAppIsPresentButNoLink(app: AppEntry): Promise<void> {
    await expect(this.row().getByText(app.name, { exact: true })).toBeVisible()
    await expect(this.home().getByRole('link', { name: new RegExp(app.name) })).toHaveCount(0)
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
