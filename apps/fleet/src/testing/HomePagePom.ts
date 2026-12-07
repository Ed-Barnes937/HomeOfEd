import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'

export class HomePagePom extends BasePage {
  private readonly board = this.page.getByTestId('board-canvas')

  async verifyIsShown(): Promise<void> {
    await expect(this.board).toBeVisible()
  }

  async verifyBoardFillsWindow(): Promise<void> {
    const { width, height } = this.page.viewportSize() ?? { width: 0, height: 0 }
    await expect.poll(() => this.boardSize()).toEqual({ width, height })
  }

  async verifyBoardResolutionMatchesWindow(): Promise<void> {
    const { width, height } = this.page.viewportSize() ?? { width: 0, height: 0 }
    const ratio = await this.page.evaluate(() => window.devicePixelRatio)
    await expect
      .poll(() =>
        this.board.evaluate((el: HTMLCanvasElement) => ({ width: el.width, height: el.height })),
      )
      .toEqual({ width: Math.round(width * ratio), height: Math.round(height * ratio) })
  }

  private async boardSize(): Promise<{ width: number; height: number }> {
    const box = await this.board.boundingBox()
    return { width: Math.round(box?.width ?? 0), height: Math.round(box?.height ?? 0) }
  }
}
