import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'

export class SandboxPom extends BasePage {
  async verifyIsShown(): Promise<void> {
    await expect(this.page.locator('[data-home="sandbox"]')).toBeVisible()
    await expect(this.page.getByRole('heading', { name: 'home of ed' })).toBeAttached()
    await expect(this.page.locator('[data-home="sandbox"] canvas')).toBeVisible()
  }
}
