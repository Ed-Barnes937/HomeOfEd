import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'

export class HomePagePom extends BasePage {
  async verifyIsShown(): Promise<void> {
    await expect(this.page.getByTestId('game-page')).toBeAttached()
    await expect(this.page.getByTestId('game-page')).toBeEmpty()
  }
}
