import { describe, expect, it } from 'vitest'

import { cutSheet, SHEET_GRID, type SheetPixels } from './planetSheet.ts'

const CELL = 64
const SIZE = CELL * SHEET_GRID

interface Painted {
  cell: number
  rx: number
  ry?: number
  dx?: number
}

function sheet(discs: readonly Painted[], extra: (x: number, y: number) => boolean = () => false) {
  const data = new Uint8ClampedArray(SIZE * SIZE * 4)
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const lit =
        extra(x, y) ||
        discs.some(({ cell, rx, ry = rx, dx = 0 }) => {
          const cx = (cell % SHEET_GRID) * CELL + CELL / 2 + dx
          const cy = Math.floor(cell / SHEET_GRID) * CELL + CELL / 2
          return ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1
        })
      const at = (y * SIZE + x) * 4
      data.set(lit ? [180, 140, 100, 255] : [2, 2, 2, 255], at)
    }
  }
  return { width: SIZE, height: SIZE, data } satisfies SheetPixels
}

const sixteen = (change: (cell: number) => Partial<Painted> = () => ({})) =>
  Array.from({ length: 16 }, (_, cell) => ({ cell, rx: 25, ...change(cell) }))

describe('cutting the planet sheet', () => {
  it('finds sixteen discs, read like a book, each where it was painted', () => {
    const discs = cutSheet(sheet(sixteen()))
    expect(discs).toHaveLength(16)
    expect(discs[0]!.x).toBeCloseTo(32, 0)
    expect(discs[0]!.y).toBeCloseTo(32, 0)
    expect(discs[6]!.x).toBeCloseTo(2 * CELL + 32, 0)
    expect(discs[6]!.y).toBeCloseTo(CELL + 32, 0)
    for (const disc of discs) expect(disc.radius).toBeGreaterThan(22)
    for (const disc of discs) expect(disc.radius).toBeLessThanOrEqual(25)
  })

  it('follows a disc painted off centre in its cell', () => {
    const discs = cutSheet(sheet(sixteen((cell) => (cell === 5 ? { dx: 4, rx: 20 } : {}))))
    expect(discs[5]!.x).toBeCloseTo(CELL + 36, 0)
  })

  it('ignores a small mark beside a disc, like a watermark in the corner', () => {
    const mark = (x: number, y: number) => x >= SIZE - 4 && y >= SIZE - 4 && x < SIZE - 1
    const discs = cutSheet(sheet(sixteen(), mark))
    expect(discs[15]!.x).toBeCloseTo(3 * CELL + 32, 0)
  })

  it('refuses a sheet with a disc missing, naming the planet', () => {
    const missing = sixteen().filter(({ cell }) => cell !== 9)
    expect(() => cutSheet(sheet(missing))).toThrow(/planet 10.*missing/)
  })

  it('refuses a disc that is not round', () => {
    const oval = sixteen((cell) => (cell === 3 ? { rx: 26, ry: 16 } : {}))
    expect(() => cutSheet(sheet(oval))).toThrow(/planet 4.*not round/)
  })

  it('refuses a disc that touches the edge of its cell', () => {
    const big = sixteen((cell) => (cell === 0 ? { rx: 33 } : {}))
    expect(() => cutSheet(sheet(big))).toThrow(/planet 1.*edge/)
  })

  it('refuses a sheet that is not square', () => {
    const wide = { width: SIZE, height: SIZE / 2, data: new Uint8ClampedArray(SIZE * SIZE * 2) }
    expect(() => cutSheet(wide)).toThrow(/square/)
  })
})
