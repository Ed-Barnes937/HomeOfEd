import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'

type Point = { x: number; y: number }

const CROSSGUARDS = [
  [0xb0, 0x8a, 0x3e],
  [0xd4, 0xac, 0x5a],
]

export class ArmouryToyPom extends BasePage {
  async verifyIsShown(): Promise<void> {
    await expect.poll(() => this.crossguard()).not.toBeNull()
  }

  async verifyNotDrawn(): Promise<void> {
    expect(await this.crossguard()).toBeNull()
  }

  async pokeSwordAndVerifyTheStageChanged(): Promise<void> {
    const before = await this.checksum()
    const at = (await this.crossguard())!
    await this.page.mouse.click(at.x, at.y)
    await expect.poll(() => this.checksum()).not.toBe(before)
  }

  private crossguard(): Promise<Point | null> {
    return this.page.evaluate((colours) => {
      const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
      const scale = canvas.width / canvas.getBoundingClientRect().width
      const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
      let count = 0
      let sumX = 0
      let sumY = 0
      for (let i = 0; i < data.length; i += 4) {
        const near = colours.some((colour) =>
          colour.every((value, channel) => Math.abs(data[i + channel]! - value) <= 2),
        )
        if (!near || data[i + 3]! < 250) continue
        const pixel = i / 4
        count++
        sumX += pixel % canvas.width
        sumY += Math.floor(pixel / canvas.width)
      }
      if (count < 120 * scale * scale) return null
      return { x: sumX / count / scale, y: sumY / count / scale }
    }, CROSSGUARDS)
  }

  private checksum(): Promise<number> {
    return this.page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
      const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
      let sum = 0
      for (let i = 0; i < data.length; i++) sum = (sum * 31 + data[i]! * (i + 1)) % 2147483647
      return sum
    })
  }
}
