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
const BOING_COLOURS = ['#f28c28', '#1fa99c', '#ffc83a']
const MARBLE_SHINE = 'rgba(255,255,255,.55)'
const SHINE_SPECK = 3
const SAND_GRAINS = ['#d4934f', '#a9682b', '#e2ad6c']
const BIRD_AREA = { least: 8, most: 80 }
const SPOUT_REACH = 24
const FLOCK_AT_LEAST = 20

type Poke = { at: Point; crowdBefore: number }
type Blob = { x: number; y: number; area: number }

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

  async marbleCount(): Promise<number> {
    await this.waitForSettledStage()
    return this.page.evaluate(
      ({ colours, shine, speck }) => {
        const mix = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
        const shines = colours.map((colour) => {
          mix.clearRect(0, 0, 1, 1)
          mix.fillStyle = colour
          mix.fillRect(0, 0, 1, 1)
          mix.fillStyle = shine
          mix.fillRect(0, 0, 1, 1)
          return [...mix.getImageData(0, 0, 1, 1).data.slice(0, 3)]
        })
        const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
        const { data, width, height } = canvas
          .getContext('2d')!
          .getImageData(0, 0, canvas.width, canvas.height)
        const isShine = (p: number) =>
          data[p * 4 + 3] === 255 &&
          shines.some(([r, g, b]) =>
            [r, g, b].every((c, k) => Math.abs(data[p * 4 + k]! - c!) <= 2),
          )
        const seen = new Uint8Array(width * height)
        let marbles = 0
        for (let start = 0; start < width * height; start++) {
          if (seen[start] || !isShine(start)) continue
          seen[start] = 1
          const queue = [start]
          for (let q = 0; q < queue.length; q++) {
            const p = queue[q]!
            const x = p % width
            for (const n of [p - width, p + width, x > 0 ? p - 1 : -1, x < width - 1 ? p + 1 : -1])
              if (n >= 0 && n < width * height && !seen[n] && isShine(n)) {
                seen[n] = 1
                queue.push(n)
              }
          }
          if (queue.length >= speck) marbles++
        }
        return marbles
      },
      { colours: BOING_COLOURS, shine: MARBLE_SHINE, speck: SHINE_SPECK },
    )
  }

  async verifyOneMoreMarbleThan(before: number): Promise<void> {
    await expect.poll(() => this.marbleCount()).toBe(before + 1)
  }

  async verifyMarblesAppear(): Promise<void> {
    await expect.poll(() => this.marbleCount(), { timeout: 10_000 }).toBeGreaterThan(0)
  }

  async verifyBoingNotDrawn(): Promise<void> {
    expect(await this.colourAnywhere(BOING_COLOURS)).toBe(0)
  }

  async inkSnapshot(): Promise<Blob[]> {
    await this.waitForSettledStage()
    return this.inkBlobs()
  }

  async verifySiltNotDrawn(before: Blob[]): Promise<void> {
    expect(await this.colourAnywhere(SAND_GRAINS)).toBe(0)
    await this.openAllToys()
    await this.switchToy('Silt', true)
    const spout = await this.siltSpout()
    const near = (blobs: Blob[]) =>
      blobs.filter(
        ({ x, y }) => Math.abs(x - spout.x) < SPOUT_REACH && Math.abs(y - spout.y) < SPOUT_REACH,
      ).length
    await expect.poll(async () => near(await this.inkBlobs())).toBeGreaterThan(0)
    expect(near(before)).toBe(0)
  }

  async verifyBoidsNotDrawn(before: Blob[]): Promise<void> {
    await this.openAllToys()
    await this.switchToy('Boids', true)
    const birds = (blobs: Blob[]) =>
      blobs.filter(({ area }) => area >= BIRD_AREA.least && area <= BIRD_AREA.most).length
    const birdsBefore = birds(before)
    await expect
      .poll(async () => birds(await this.inkBlobs()) - birdsBefore)
      .toBeGreaterThan(FLOCK_AT_LEAST)
  }

  async verifyBirdsFly(): Promise<void> {
    await this.waitForSettledStage()
    const label = this.page.getByRole('link', { name: 'Boids', exact: true })
    const before = await label.boundingBox()
    await expect.poll(() => label.boundingBox()).not.toEqual(before)
  }

  private async colourAnywhere(colours: readonly string[]): Promise<number> {
    await this.waitForSettledStage()
    const { width, height } = this.page.viewportSize()!
    return this.countColour({ x: 0, y: 0, width, height }, colours)
  }

  private inkBlobs(): Promise<Blob[]> {
    return this.page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
      const scale = canvas.width / canvas.getBoundingClientRect().width
      const { data, width, height } = canvas
        .getContext('2d')!
        .getImageData(0, 0, canvas.width, canvas.height)
      const isInk = (p: number) =>
        data[p * 4 + 3] === 255 &&
        data[p * 4]! < 90 &&
        data[p * 4 + 1]! < 90 &&
        data[p * 4 + 2]! < 90
      const seen = new Uint8Array(width * height)
      const blobs: Blob[] = []
      for (let start = 0; start < width * height; start++) {
        if (seen[start] || !isInk(start)) continue
        seen[start] = 1
        const queue = [start]
        let sumX = 0
        let sumY = 0
        for (let q = 0; q < queue.length; q++) {
          const p = queue[q]!
          const x = p % width
          sumX += x
          sumY += Math.floor(p / width)
          for (const n of [p - width, p + width, x > 0 ? p - 1 : -1, x < width - 1 ? p + 1 : -1])
            if (n >= 0 && n < width * height && !seen[n] && isInk(n)) {
              seen[n] = 1
              queue.push(n)
            }
        }
        blobs.push({
          x: sumX / queue.length / scale,
          y: sumY / queue.length / scale,
          area: queue.length / (scale * scale),
        })
      }
      return blobs
    })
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
    const ink = await this.page.evaluate(
      (points) =>
        points.filter(({ x, y }) => document.elementFromPoint(x, y)?.tagName === 'CANVAS'),
      await this.inkPoints(around, reach),
    )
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
