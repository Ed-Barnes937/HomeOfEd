import { expect } from '@playwright/experimental-ct-react'

import { SandboxPom } from './SandboxPom.ts'

type Point = { x: number; y: number }

const SILT_LABEL_OFFSET = { x: 26, y: 2 }
const SPOUT_TAP_DEPTH = 10

export class SandboxToysPom extends SandboxPom {
  async verifyToyLink(name: string, href: string, kind: string): Promise<void> {
    await this.verifyAppLink(name, href)
    await expect(this.page.getByRole('link', { name, exact: true })).toHaveAttribute(
      'data-toy',
      kind,
    )
  }

  async pokeSilt(): Promise<void> {
    await this.waitForSettledStage()
    const spout = await this.siltSpout()
    await this.page.mouse.click(spout.x, spout.y + SPOUT_TAP_DEPTH)
  }

  async sandPixels(): Promise<number> {
    await this.waitForSettledStage()
    return this.page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
      const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
      let sand = 0
      for (let i = 0; i < data.length; i += 4) {
        const [r, g, b, a] = [data[i]!, data[i + 1]!, data[i + 2]!, data[i + 3]!]
        if (a === 255 && r > g && g > b && r - b > 90) sand++
      }
      return sand
    })
  }

  async verifyMoreSandThan(before: number, atLeast: number): Promise<void> {
    await expect.poll(() => this.sandPixels()).toBeGreaterThan(before + atLeast)
  }

  private async siltSpout(): Promise<Point> {
    const label = this.page.getByRole('link', { name: 'Silt', exact: true })
    await expect(label).toBeVisible()
    const box = (await label.boundingBox())!
    return {
      x: Math.round(box.x - SILT_LABEL_OFFSET.x),
      y: Math.round(box.y + box.height / 2 - SILT_LABEL_OFFSET.y),
    }
  }
}
