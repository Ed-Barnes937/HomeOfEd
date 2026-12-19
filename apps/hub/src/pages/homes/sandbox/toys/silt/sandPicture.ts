import type { World } from '../../toy.ts'
import { type Activity, activeRows } from './sandSim.ts'

const LIGHT_SAND = ['#c07a35', '#d4934f', '#a9682b', '#e2ad6c']
const DARK_SAND = ['#e0955f', '#c98450', '#f0b27a', '#b8743f']

const packColour = (hex: string): number => {
  const n = parseInt(hex.slice(1), 16)
  return ((255 << 24) | ((n & 0xff) << 16) | (n & 0xff00) | ((n >> 16) & 0xff)) >>> 0
}

const SAND_COLOURS = {
  light: Uint32Array.from([0, ...LIGHT_SAND.map(packColour)]),
  dark: Uint32Array.from([0, ...DARK_SAND.map(packColour)]),
}

interface Surface {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  image: ImageData
  pixels: Uint32Array
}

export interface SandPicture {
  mark(activity: Activity): void
  markAll(): void
  draw(ctx: CanvasRenderingContext2D, world: World, dark: boolean): void
}

export function createSandPicture(): SandPicture {
  let surface: Surface | null = null
  let paintedDark: boolean | null = null
  let first = 0
  let last = Infinity

  const surfaceFor = (columns: number, rows: number): Surface => {
    if (surface?.canvas.width === columns && surface.canvas.height === rows) return surface
    const canvas = document.createElement('canvas')
    canvas.width = columns
    canvas.height = rows
    const ctx = canvas.getContext('2d')!
    const image = ctx.createImageData(columns, rows)
    first = 0
    last = Infinity
    surface = { canvas, ctx, image, pixels: new Uint32Array(image.data.buffer) }
    return surface
  }

  return {
    mark(activity) {
      const rows = activeRows(activity)
      if (!rows) return
      first = Math.min(first, rows.first)
      last = Math.max(last, rows.last)
    },

    markAll() {
      first = 0
      last = Infinity
    },

    draw(ctx, world, dark) {
      const { columns, rows, sand, cell } = world
      const target = surfaceFor(columns, rows)
      if (dark !== paintedDark) {
        paintedDark = dark
        first = 0
        last = Infinity
      }
      const top = Math.max(0, first)
      const bottom = Math.min(rows - 1, last)
      if (top <= bottom) {
        const colours = dark ? SAND_COLOURS.dark : SAND_COLOURS.light
        const { pixels } = target
        for (let i = top * columns; i < (bottom + 1) * columns; i++) pixels[i] = colours[sand[i]!]!
        target.ctx.putImageData(target.image, 0, 0, 0, top, columns, bottom - top + 1)
      }
      first = Infinity
      last = -1
      const smoothing = ctx.imageSmoothingEnabled
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(target.canvas, 0, 0, columns * cell, rows * cell)
      ctx.imageSmoothingEnabled = smoothing
    },
  }
}
