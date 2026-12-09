import { tileArt } from '../tileArt.ts'
import { seededRandom } from '../wobble.ts'
import paperUrl from './paper.webp'

export const PAPER = '#f4f0e6'

const TILE = 512
const LATTICE = 64

// Ed's paper, a seamless 512 px tile whose mean colour is PAPER; the drawn tile stands in.
const paper = tileArt('paper', paperUrl, drawnPaperTile)

export const loadPaper = paper.ready

function drawnPaperTile(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = TILE
  canvas.height = TILE
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const next = seededRandom(41)
  const lattice = Array.from({ length: LATTICE * LATTICE }, next)
  const at = (i: number, j: number) =>
    lattice[
      (((j % LATTICE) + LATTICE) % LATTICE) * LATTICE + (((i % LATTICE) + LATTICE) % LATTICE)
    ]!
  const smooth = (t: number) => t * t * (3 - 2 * t)
  const noise = (x: number, y: number) => {
    const i = Math.floor(x)
    const j = Math.floor(y)
    const u = smooth(x - i)
    const v = smooth(y - j)
    const top = at(i, j) + (at(i + 1, j) - at(i, j)) * u
    const bottom = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * u
    return top + (bottom - top) * v
  }
  const image = ctx.createImageData(TILE, TILE)
  const cell = TILE / LATTICE
  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      const cloud = 0.6 * noise(x / cell, y / cell) + 0.4 * noise((x * 4) / cell, (y * 4) / cell)
      const tooth = next()
      const alpha = Math.max(0, (cloud - 0.5) * 0.06) + (tooth < 0.12 ? 0.04 : 0)
      const i = (y * TILE + x) * 4
      image.data[i] = 120
      image.data[i + 1] = 108
      image.data[i + 2] = 88
      image.data[i + 3] = Math.round(alpha * 255)
    }
  }
  ctx.putImageData(image, 0, 0)
  return canvas
}

export function drawPaper(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, width, height)
  const source = paper.tile()
  const pattern = source && ctx.createPattern(source, 'repeat')
  if (!pattern) return
  ctx.fillStyle = pattern
  ctx.fillRect(0, 0, width, height)
}
