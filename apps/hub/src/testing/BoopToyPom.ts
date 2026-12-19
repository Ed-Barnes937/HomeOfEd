import { BasePage } from '@hoe/test-kit'
import { expect } from '@playwright/experimental-ct-react'

type Point = { x: number; y: number }
type LitCells = { pixels: number; cells: number; first: Point | null }

const BAND = 64
const ROW_START = 100
const SATURATION = 40
const A_ROW_OF_CELLS = 3

export class BoopToyPom extends BasePage {
  async verifyIsShown(): Promise<void> {
    await expect
      .poll(async () => (await this.litCells()).cells)
      .toBeGreaterThanOrEqual(A_ROW_OF_CELLS)
  }

  async verifyNotDrawn(): Promise<void> {
    expect((await this.litCells()).pixels).toBe(0)
  }

  async pokeFirstLitCellAndVerifyItGoesDark(): Promise<void> {
    const before = await this.litCells()
    await this.page.mouse.click(before.first!.x, before.first!.y)
    await expect.poll(async () => (await this.litCells()).cells).toBe(before.cells - 1)
    expect((await this.litCells()).pixels).toBeLessThan(before.pixels)
  }

  private litCells(): Promise<LitCells> {
    return this.page.evaluate(
      ({ band, rowStart, saturation }) => {
        const canvas = document.querySelector<HTMLCanvasElement>('[data-home="sandbox"] canvas')!
        const scale = canvas.width / canvas.getBoundingClientRect().width
        const top = Math.floor(canvas.height - band * scale)
        const left = Math.floor(rowStart * scale)
        const { data, width } = canvas
          .getContext('2d')!
          .getImageData(left, top, canvas.width - left, canvas.height - top)
        const lit: [number, number][] = []
        for (let i = 0; i < data.length; i += 4) {
          const channels = [data[i]!, data[i + 1]!, data[i + 2]!]
          if (Math.max(...channels) - Math.min(...channels) < saturation) continue
          lit.push([(i / 4) % width, Math.floor(i / 4 / width)])
        }
        if (!lit.length) return { pixels: 0, cells: 0, first: null }
        const columns = [...new Set(lit.map(([x]) => x))].sort((a, b) => a - b)
        const cells = columns.filter((x, i) => i === 0 || x - columns[i - 1]! > 2 * scale).length
        const firstX = Math.min(...lit.map(([x]) => x))
        const firstCell = lit.filter(([x]) => x < firstX + 20 * scale)
        const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length
        return {
          pixels: lit.length,
          cells,
          first: {
            x: (left + mean(firstCell.map(([x]) => x))) / scale,
            y: (top + mean(firstCell.map(([, y]) => y))) / scale,
          },
        }
      },
      { band: BAND, rowStart: ROW_START, saturation: SATURATION },
    )
  }
}
