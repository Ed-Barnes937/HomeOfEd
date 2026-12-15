import { ARENA, type Point, SHOT_RADIUS } from './arena.ts'

const CELL = 4
const COLUMNS = Math.ceil(ARENA.width / CELL)
const ROWS = Math.ceil(ARENA.height / CELL)
const TOUCH = 2 * SHOT_RADIUS

export interface Piece {
  readonly from: number
  readonly to: number
  readonly start: Point
  readonly end: Point
}

export interface Path {
  readonly side: number
  readonly pieces: readonly Piece[]
}

export interface Meeting {
  readonly first: number
  readonly second: number
  readonly time: number
  readonly at: Point
}

export function findMeetings(paths: readonly Path[]): Meeting[] {
  const cells: number[][] = Array.from({ length: COLUMNS * ROWS }, () => [])
  const checkedFor = paths.map(() => -1)
  const meetings: Meeting[] = []
  paths.forEach((path, index) => {
    eachCell(path, cells, (cell) => {
      for (const other of cell) {
        if (checkedFor[other] === index || paths[other]!.side === path.side) continue
        checkedFor[other] = index
        const meeting = firstTouch(other, index, paths[other]!, path)
        if (meeting) meetings.push(meeting)
      }
      cell.push(index)
    })
  })
  return meetings.sort((a, b) => a.time - b.time || a.first - b.first || a.second - b.second)
}

function eachCell(path: Path, cells: number[][], visit: (cell: number[]) => void): void {
  const xs = path.pieces.flatMap((piece) => [piece.start.x, piece.end.x])
  const ys = path.pieces.flatMap((piece) => [piece.start.y, piece.end.y])
  const left = cellIndex(Math.min(...xs) - SHOT_RADIUS, COLUMNS)
  const right = cellIndex(Math.max(...xs) + SHOT_RADIUS, COLUMNS)
  const top = cellIndex(Math.min(...ys) - SHOT_RADIUS, ROWS)
  const bottom = cellIndex(Math.max(...ys) + SHOT_RADIUS, ROWS)
  for (let row = top; row <= bottom; row++) {
    for (let column = left; column <= right; column++) visit(cells[row * COLUMNS + column]!)
  }
}

function cellIndex(at: number, count: number): number {
  return Math.min(Math.max(Math.floor(at / CELL), 0), count - 1)
}

function firstTouch(first: number, second: number, a: Path, b: Path): Meeting | null {
  let earliest: Meeting | null = null
  for (const pa of a.pieces) {
    for (const pb of b.pieces) {
      const from = Math.max(pa.from, pb.from)
      const to = Math.min(pa.to, pb.to)
      if (from > to || (earliest && earliest.time <= from)) continue
      const time = touchBetween(pa, pb, from, to)
      if (time === null || (earliest && earliest.time <= time)) continue
      const pointA = positionAt(pa, time)
      const pointB = positionAt(pb, time)
      earliest = {
        first,
        second,
        time,
        at: { x: (pointA.x + pointB.x) / 2, y: (pointA.y + pointB.y) / 2 },
      }
    }
  }
  return earliest
}

function touchBetween(a: Piece, b: Piece, from: number, to: number): number | null {
  const pointA = positionAt(a, from)
  const pointB = positionAt(b, from)
  const gap = { x: pointA.x - pointB.x, y: pointA.y - pointB.y }
  const velocityA = velocityOf(a)
  const velocityB = velocityOf(b)
  const closing = { x: velocityA.x - velocityB.x, y: velocityA.y - velocityB.y }
  const outside = gap.x * gap.x + gap.y * gap.y - TOUCH * TOUCH
  if (outside <= 0) return from
  const along = gap.x * closing.x + gap.y * closing.y
  const speedSquared = closing.x * closing.x + closing.y * closing.y
  if (along >= 0 || speedSquared === 0) return null
  const discriminant = along * along - speedSquared * outside
  if (discriminant < 0) return null
  const time = from + (-along - Math.sqrt(discriminant)) / speedSquared
  return time <= to ? time : null
}

function velocityOf({ from, to, start, end }: Piece): Point {
  const span = to - from
  return span > 0 ? { x: (end.x - start.x) / span, y: (end.y - start.y) / span } : { x: 0, y: 0 }
}

function positionAt(piece: Piece, time: number): Point {
  const velocity = velocityOf(piece)
  const elapsed = time - piece.from
  return { x: piece.start.x + velocity.x * elapsed, y: piece.start.y + velocity.y * elapsed }
}
