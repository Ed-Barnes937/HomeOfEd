import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'
import type { Locator } from '@playwright/test'

type Gaze = { x: number; y: number }

export class ToyboxToysPom extends BasePage {
  async verifyIsShown(): Promise<void> {
    await expect(this.page.locator('[data-home="toybox"] nav [data-app-id]').first()).toBeVisible()
  }

  async verifyBespokeToy(id: string, part: string, count: number): Promise<void> {
    await expect(this.toy(id)).toHaveAttribute('data-toy', 'bespoke')
    await expect(this.art(id).locator(`[data-${part}]`)).toHaveCount(count)
  }

  async verifyToyReads(id: string, words: string[]): Promise<void> {
    for (const word of words) {
      await expect(this.art(id).locator('text', { hasText: word }).first()).toBeAttached()
    }
  }

  async pointAtSideOf(id: string, side: 'left' | 'right'): Promise<void> {
    const box = (await this.art(id).boundingBox())!
    const { width } = this.page.viewportSize()!
    const x =
      side === 'left' ? Math.max(4, box.x - 160) : Math.min(width - 4, box.x + box.width + 160)
    await this.page.mouse.move(x, box.y + box.height / 2, { steps: 4 })
  }

  async verifyEyesLook(id: string, side: 'left' | 'right'): Promise<void> {
    await expect
      .poll(async () => {
        const gazes = await this.gazes(id)
        return gazes.length > 0 && gazes.every((gaze) => sideOf(gaze) === side)
      })
      .toBe(true)
  }

  gazes(id: string): Promise<Gaze[]> {
    return this.art(id).evaluate((art) => {
      const centre = (element: Element) => {
        const rect = element.getBoundingClientRect()
        return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
      }
      const pupils = [...art.querySelectorAll('[data-pupil]')]
      return [...art.querySelectorAll('[data-eye]')].map((eye, i) => {
        const white = centre(eye)
        const pupil = centre(pupils[i]!)
        return { x: pupil.x - white.x, y: pupil.y - white.y }
      })
    })
  }

  async hover(id: string): Promise<void> {
    await this.art(id).hover()
  }

  async verifyHoverMoves(id: string): Promise<void> {
    await this.hover(id)
    await expect.poll(() => this.runningArtAnimations(id)).toBeGreaterThan(0)
  }

  runningArtAnimations(id: string): Promise<number> {
    return this.art(id).evaluate(
      (art) =>
        art
          .getAnimations({ subtree: true })
          .filter((animation) => animation.playState === 'running').length,
    )
  }

  private toy(id: string): Locator {
    return this.page.locator(`[data-home="toybox"] nav [data-app-id="${id}"]`)
  }

  private art(id: string): Locator {
    return this.toy(id).locator('[data-toy-body] > svg')
  }
}

function sideOf(gaze: Gaze): 'left' | 'right' | 'ahead' {
  if (gaze.x < -0.5) return 'left'
  if (gaze.x > 0.5) return 'right'
  return 'ahead'
}
