import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'
import type { Locator } from '@playwright/test'

type Box = { x: number; y: number; width: number; height: number }

const intersects = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

export class ToyboxPom extends BasePage {
  async verifyIsShown(): Promise<void> {
    await expect(this.home()).toBeVisible()
    await expect(this.page.getByRole('heading', { name: 'home of ed' })).toBeAttached()
    await expect(this.labels().first()).toBeVisible()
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
    ]
    expect(corner).toHaveLength(2)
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
