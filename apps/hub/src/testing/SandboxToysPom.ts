import { expect } from '@playwright/experimental-ct-react'

import { SandboxPom } from './SandboxPom.ts'

type Point = { x: number; y: number }

const SILT_LABEL_OFFSET = { x: 26, y: 2 }
const SPOUT_TAP_DEPTH = 10
const BOIDS_LABEL_LIFT = 34
const FLOCK_SEARCH = 160
const CROWD_REACH = 40
const FLOOR_BAND = 64
const CANNON = { x: 44, lift: 28 }
const MARBLE_COLOURS = [
  [242, 140, 40],
  [31, 169, 156],
  [255, 200, 58],
]
const CANNON_CLEARANCE = 90
const MARBLE_AREA = { least: 120, most: 400 }

type Poke = { at: Point; crowdBefore: number }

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

  async pokeBoids(): Promise<Poke> {
    await this.waitForSettledStage()
    const label = this.page.getByRole('link', { name: 'Boids', exact: true })
    await expect(label).toBeVisible()
    const box = (await label.boundingBox())!
    const guess = { x: box.x + box.width / 2, y: box.y + box.height + BOIDS_LABEL_LIFT }
    const at = await this.nearestInk(guess, FLOCK_SEARCH)
    const crowdBefore = await this.inkWithin(at, CROWD_REACH)
    await this.page.mouse.click(at.x, at.y)
    return { at, crowdBefore }
  }

  async verifyFlockScatteredFrom({ at, crowdBefore }: Poke): Promise<void> {
    expect(crowdBefore).toBeGreaterThan(0)
    await expect.poll(() => this.inkWithin(at, CROWD_REACH)).toBeLessThan(crowdBefore / 2)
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

  async pokeBoingCannon(): Promise<void> {
    await this.waitForSettledStage()
    const { height } = this.page.viewportSize()!
    await this.page.mouse.click(CANNON.x, height - FLOOR_BAND - CANNON.lift)
  }

  async marblePixels(): Promise<number> {
    await this.waitForSettledStage()
    return this.page.evaluate(
      ({ colours, clearance }) => {
        const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
        const scale = canvas.width / canvas.getBoundingClientRect().width
        const left = Math.round(clearance * scale)
        const { data } = canvas
          .getContext('2d')!
          .getImageData(left, 0, canvas.width - left, canvas.height)
        let marble = 0
        for (let i = 0; i < data.length; i += 4)
          if (
            data[i + 3] === 255 &&
            colours.some(
              ([r, g, b]) =>
                Math.abs(data[i]! - r!) < 6 &&
                Math.abs(data[i + 1]! - g!) < 6 &&
                Math.abs(data[i + 2]! - b!) < 6,
            )
          )
            marble++
        return marble / (scale * scale)
      },
      { colours: MARBLE_COLOURS, clearance: CANNON_CLEARANCE },
    )
  }

  async verifyOneMoreMarbleThan(before: number): Promise<void> {
    await expect.poll(() => this.marblePixels()).toBeGreaterThan(before + MARBLE_AREA.least)
    expect(await this.marblePixels()).toBeLessThan(before + MARBLE_AREA.most)
  }

  private inkPoints(around: Point, reach: number): Promise<Point[]> {
    return this.page.evaluate(
      ({ around, reach }) => {
        const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
        const scale = canvas.width / canvas.getBoundingClientRect().width
        const left = Math.max(0, Math.round((around.x - reach) * scale))
        const top = Math.max(0, Math.round((around.y - reach) * scale))
        const size = Math.round(reach * 2 * scale)
        const { data, width, height } = canvas.getContext('2d')!.getImageData(left, top, size, size)
        const ink: Point[] = []
        for (let y = 0; y < height; y++)
          for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4
            if (data[i + 3] === 255 && data[i]! < 90 && data[i + 1]! < 90 && data[i + 2]! < 90)
              ink.push({ x: (left + x) / scale, y: (top + y) / scale })
          }
        return ink
      },
      { around, reach },
    )
  }

  private async nearestInk(around: Point, reach: number): Promise<Point> {
    const ink = await this.inkPoints(around, reach)
    expect(ink.length).toBeGreaterThan(0)
    const distance = (p: Point) => Math.hypot(p.x - around.x, p.y - around.y)
    const nearest = ink.reduce((best, p) => (distance(p) < distance(best) ? p : best))
    return { x: Math.round(nearest.x), y: Math.round(nearest.y) }
  }

  private async inkWithin(at: Point, reach: number): Promise<number> {
    const ink = await this.inkPoints(at, reach)
    return ink.filter((p) => Math.hypot(p.x - at.x, p.y - at.y) < reach).length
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
