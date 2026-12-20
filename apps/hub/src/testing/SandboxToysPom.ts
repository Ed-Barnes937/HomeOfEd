import { expect } from '@playwright/experimental-ct-react'

import { APPS } from '../pages/appRegistry.ts'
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
const STIR_FROM = { x: 0.3, y: 0.66 }
const STIR_TO = { x: 0.7, y: 0.66 }
const LETTER_BELOW_BIRD = 16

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
    const at = await this.nearestBird(guess, FLOCK_SEARCH)
    const crowdBefore = await this.birdsWithin(at, CROWD_REACH)
    await this.page.touchscreen.tap(at.x, at.y)
    return { at, crowdBefore }
  }

  async verifyFlockScatteredFrom({ at, crowdBefore }: Poke): Promise<void> {
    await this.verifyBlurb(APPS.find((app) => app.id === 'boids')!.blurb)
    expect(crowdBefore).toBeGreaterThan(1)
    await expect.poll(() => this.birdsWithin(at, CROWD_REACH)).toBeLessThan(crowdBefore / 2)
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

  async verifyWholeFlockPerchedOnWordmark(flock: number): Promise<void> {
    await this.waitForSettledStage()
    const birds = await this.birdBlobs()
    const onLetters = await this.page.evaluate(
      ({ birds, reach }) => {
        const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
        const scale = canvas.width / canvas.getBoundingClientRect().width
        const ctx = canvas.getContext('2d')!
        const pixel = (x: number, y: number) =>
          ctx.getImageData(Math.round(x * scale), Math.round(y * scale), 1, 1).data
        const ink = (x: number, y: number) => {
          const [r, g, b, a] = pixel(x, y)
          return a === 255 && ((r! < 90 && g! < 90 && b! < 90) || (r! > 150 && b! < 90))
        }
        return birds.filter(({ x, y }) => {
          let below = y
          while (below < y + reach && ink(x, below)) below += 0.5
          while (below < y + reach && !ink(x, below)) below += 0.5
          return below < y + reach
        }).length
      },
      { birds, reach: LETTER_BELOW_BIRD },
    )
    expect(onLetters).toBeGreaterThanOrEqual(flock)
  }

  async verifyBirdsFlyWhenStirred(): Promise<void> {
    await this.waitForSettledStage()
    const label = this.page.getByRole('link', { name: 'Boids', exact: true })
    const before = await label.boundingBox()
    const { width, height } = this.page.viewportSize()!
    await this.page.mouse.move(width * STIR_FROM.x, height * STIR_FROM.y)
    await this.page.mouse.move(width * STIR_TO.x, height * STIR_TO.y, { steps: 8 })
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

  private async birdBlobs(): Promise<Blob[]> {
    return (await this.inkBlobs()).filter(
      ({ area }) => area >= BIRD_AREA.least && area <= BIRD_AREA.most,
    )
  }

  private async nearestBird(around: Point, reach: number): Promise<Point> {
    const distance = (p: Point) => Math.hypot(p.x - around.x, p.y - around.y)
    const birds = await this.page.evaluate(
      (points) =>
        points.filter(({ x, y }) => document.elementFromPoint(x, y)?.tagName === 'CANVAS'),
      (await this.birdBlobs()).filter((bird) => distance(bird) < reach),
    )
    expect(birds.length).toBeGreaterThan(0)
    const nearest = birds.reduce((best, p) => (distance(p) < distance(best) ? p : best))
    return { x: Math.round(nearest.x), y: Math.round(nearest.y) }
  }

  private async birdsWithin(at: Point, reach: number): Promise<number> {
    const birds = await this.birdBlobs()
    return birds.filter((bird) => Math.hypot(bird.x - at.x, bird.y - at.y) < reach).length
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
