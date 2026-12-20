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

export function carrySand(
  sand: Uint8Array,
  columns: number,
  rows: number,
  solid: Uint8Array,
): Uint8Array {
  const carried = new Uint8Array(columns * rows)
  const shift = (rows - sand.length / columns) * columns
  for (let i = Math.max(0, shift); i < carried.length; i++) {
    if (!solid[i]) carried[i] = sand[i - shift] ?? 0
  }
  return carried
}

type WorldLayout = Pick<
  World,
  | 'width'
  | 'height'
  | 'phone'
  | 'floorY'
  | 'wordmark'
  | 'cell'
  | 'columns'
  | 'rows'
  | 'solid'
  | 'sand'
>

const layoutWorld = (width: number, height: number, previous: WorldLayout | null): WorldLayout => {
  const measureCtx = document.createElement('canvas').getContext('2d')!
  const wordmark = layoutWordmark(width, height, measureWith(measureCtx))
  const floorY = height - floorBand(wordmark.phone)
  const columns = Math.ceil(width / CELL)
  const rows = Math.max(1, Math.floor(floorY / CELL))
  const solid = rasterise(wordmark, columns, rows)
  const sand =
    previous?.columns === columns
      ? carrySand(previous.sand, columns, rows, solid)
      : new Uint8Array(columns * rows)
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
    sand,
  }
}

export function createWorld(width: number, height: number): World {
  const world: World = {
    ...layoutWorld(width, height, null),
    cellAt(x, y) {
      if (x < 0 || x >= world.width || y < 0 || y >= world.floorY) return -1
      return Math.floor(y / CELL) * world.columns + Math.floor(x / CELL)
    },
    isSolid(x, y) {
      const i = world.cellAt(x, y)
      return i >= 0 && world.solid[i] === 1
    },
    occupied(x, y) {
      const i = world.cellAt(x, y)
      return i >= 0 && (world.solid[i] === 1 || world.sand[i]! > 0)
    },
    pointer: { x: -999, y: -999, inside: false, down: false, grabbed: false, movedAt: -Infinity },
  }
  return world
}

export function refreshWorld(world: World, width: number, height: number): void {
  Object.assign(world, layoutWorld(width, height, world))
}
