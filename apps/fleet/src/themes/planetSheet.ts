export const SHEET_GRID = 4

const LIT = 40
const SMALLEST_DISC = 0.2
const ROUND = 0.92
const SPILL = 0.06
const SEARCH = 1.3
const TRIM = 0.97

export interface SheetPixels {
  width: number
  height: number
  data: Uint8ClampedArray
}

export interface SheetDisc {
  x: number
  y: number
  radius: number
}

interface Cell {
  left: number
  top: number
  size: number
}

function lit(sheet: SheetPixels, x: number, y: number) {
  const at = (y * sheet.width + x) * 4
  const { data } = sheet
  return Math.max(data[at]!, data[at + 1]!, data[at + 2]!) > LIT
}

function litPixels(sheet: SheetPixels, cell: Cell, near: SheetDisc | null) {
  let count = 0
  let sumX = 0
  let sumY = 0
  for (let y = cell.top; y < cell.top + cell.size; y++) {
    for (let x = cell.left; x < cell.left + cell.size; x++) {
      if (!lit(sheet, x, y)) continue
      if (near && Math.hypot(x + 0.5 - near.x, y + 0.5 - near.y) > near.radius * SEARCH) continue
      count++
      sumX += x + 0.5
      sumY += y + 0.5
    }
  }
  return { x: sumX / count, y: sumY / count, radius: Math.sqrt(count / Math.PI), count }
}

function cutCell(sheet: SheetPixels, cell: Cell, name: string): SheetDisc {
  const rough = litPixels(sheet, cell, null)
  if (rough.radius < cell.size * SMALLEST_DISC) throw new Error(`${name} is missing`)
  const disc = litPixels(sheet, cell, rough)
  const reach = Math.max(
    cell.left - (disc.x - disc.radius),
    disc.x + disc.radius - (cell.left + cell.size),
    cell.top - (disc.y - disc.radius),
    disc.y + disc.radius - (cell.top + cell.size),
  )
  if (reach > -1) throw new Error(`${name} touches the edge of its cell`)
  let inside = 0
  let outside = 0
  for (let y = cell.top; y < cell.top + cell.size; y++) {
    for (let x = cell.left; x < cell.left + cell.size; x++) {
      const distance = Math.hypot(x + 0.5 - disc.x, y + 0.5 - disc.y)
      if (distance > disc.radius * SEARCH || !lit(sheet, x, y)) continue
      if (distance <= disc.radius) inside++
      else if (distance > disc.radius + 1.5) outside++
    }
  }
  const area = Math.PI * disc.radius ** 2
  if (inside < area * ROUND || outside > area * SPILL) throw new Error(`${name} is not round`)
  return { x: disc.x, y: disc.y, radius: disc.radius * TRIM }
}

export function cutSheet(sheet: SheetPixels): SheetDisc[] {
  const side = Math.min(sheet.width, sheet.height)
  if (Math.abs(sheet.width - sheet.height) > side * 0.02)
    throw new Error(`the planet sheet is ${sheet.width} x ${sheet.height}, not square`)
  const size = Math.floor(side / SHEET_GRID)
  return Array.from({ length: SHEET_GRID * SHEET_GRID }, (_, i) =>
    cutCell(
      sheet,
      { left: (i % SHEET_GRID) * size, top: Math.floor(i / SHEET_GRID) * size, size },
      `planet ${i + 1}`,
    ),
  )
}

export interface PlanetArt {
  image: CanvasImageSource
  discs: readonly SheetDisc[]
}

export async function loadPlanetArt(url: string): Promise<PlanetArt> {
  const image = new Image()
  image.src = url
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('no 2d canvas to read the planet sheet')
  ctx.drawImage(image, 0, 0)
  return { image, discs: cutSheet(ctx.getImageData(0, 0, canvas.width, canvas.height)) }
}
