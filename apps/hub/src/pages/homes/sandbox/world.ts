import { floorBand } from './slots.ts'
import type { World } from './toy.ts'
import { layoutWordmark, type WordmarkLayout, wordmarkFont } from './wordmark.ts'

const CELL = 4
const SOLID_ALPHA = 110

const measureWith =
  (ctx: CanvasRenderingContext2D) =>
  (text: string, style: 'bold' | 'serif', fontSize: number): number => {
    ctx.font = wordmarkFont(style, fontSize)
    return ctx.measureText(text).width
  }

const rasterise = (wordmark: WordmarkLayout, columns: number, rows: number): Uint8Array => {
  const mask = document.createElement('canvas')
  mask.width = columns
  mask.height = rows
  const ctx = mask.getContext('2d', { willReadFrequently: true })!
  for (const segment of wordmark.segments) {
    ctx.font = wordmarkFont(segment.style, wordmark.fontSize / CELL)
    ctx.fillText(segment.text, segment.x / CELL, segment.baseline / CELL)
  }
  const pixels = ctx.getImageData(0, 0, columns, rows).data
  const solid = new Uint8Array(columns * rows)
  for (let i = 0; i < solid.length; i++) solid[i] = pixels[i * 4 + 3]! > SOLID_ALPHA ? 1 : 0
  return solid
}

export function createWorld(width: number, height: number): World {
  const measureCtx = document.createElement('canvas').getContext('2d')!
  const wordmark = layoutWordmark(width, height, measureWith(measureCtx))
  const floorY = height - floorBand(wordmark.phone)
  const columns = Math.ceil(width / CELL)
  const rows = Math.max(1, Math.floor(floorY / CELL))
  const solid = rasterise(wordmark, columns, rows)
  return {
    width,
    height,
    phone: wordmark.phone,
    floorY,
    wordmark,
    cell: CELL,
    columns,
    rows,
    solid,
    isSolid(x, y) {
      if (x < 0 || x >= width || y < 0 || y >= floorY) return false
      return solid[Math.floor(y / CELL) * columns + Math.floor(x / CELL)] === 1
    },
    pointer: { x: -999, y: -999, inside: false, movedAt: -Infinity },
  }
}
