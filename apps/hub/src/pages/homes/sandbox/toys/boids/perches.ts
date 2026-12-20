import type { World } from '../../toy.ts'

export interface Perch {
  x: number
  y: number
}

export interface KeepOut {
  left: number
  top: number
  right: number
  bottom: number
}

export type PerchField = Pick<World, 'wordmark' | 'cell' | 'columns' | 'rows' | 'solid'>

const linesOf = (field: PerchField): { baseline: number; left: number; right: number }[] => {
  const lines = new Map<number, { baseline: number; left: number; right: number }>()
  for (const { baseline, x, width } of field.wordmark.segments) {
    const line = lines.get(baseline) ?? { baseline, left: x, right: x + width }
    line.left = Math.min(line.left, x)
    line.right = Math.max(line.right, x + width)
    lines.set(baseline, line)
  }
  return [...lines.values()].sort((a, b) => a.baseline - b.baseline)
}

const FLAT = 1

const topEdges = (field: PerchField): { flat: Perch[]; round: Perch[] } => {
  const { cell, columns, rows, solid } = field
  const flat: Perch[] = []
  const round: Perch[] = []
  let bandTop = 0
  for (const line of linesOf(field)) {
    const bandBottom = Math.min(rows, Math.ceil(line.baseline / cell))
    const first = Math.max(0, Math.floor(line.left / cell))
    const last = Math.min(columns, Math.ceil(line.right / cell))
    const tops = new Map<number, number>()
    for (let column = first; column < last; column++) {
      for (let row = bandTop; row < bandBottom; row++) {
        if (solid[row * columns + column] !== 1) continue
        if (row === 0 || solid[(row - 1) * columns + column] !== 1) tops.set(column, row)
        break
      }
    }
    for (const [column, row] of tops) {
      const level = [column - 1, column + 1].every(
        (side) => Math.abs((tops.get(side) ?? -Infinity) - row) <= FLAT,
      )
      ;(level ? flat : round).push({ x: (column + 0.5) * cell, y: row * cell })
    }
    bandTop = bandBottom
  }
  return { flat, round }
}

const apart = (perches: readonly Perch[], edge: Perch, spacing: number): boolean =>
  perches.every((perch) => Math.hypot(perch.x - edge.x, perch.y - edge.y) >= spacing)

const spread = (edges: Perch[], count: number, spacing: number, phase: number): Perch[] => {
  if (edges.length === 0) return []
  const stride = edges.length / Math.min(count, edges.length)
  const perches: Perch[] = []
  let next = 0
  for (let k = 0; k < count; k++) {
    let index = Math.max(next, Math.floor((k + phase) * stride))
    while (index < edges.length && !apart(perches, edges[index]!, spacing)) index++
    if (index >= edges.length) break
    perches.push(edges[index]!)
    next = index + 1
  }
  return perches
}

const packed = (edges: Perch[], spacing: number, from: Perch[] = []): Perch[] =>
  edges.reduce(
    (perches, edge) => (apart(perches, edge, spacing) ? [...perches, edge] : perches),
    from,
  )

export function placePerches(
  field: PerchField,
  count: number,
  spacing: number,
  phase: number,
  keepOut: readonly KeepOut[] = [],
): Perch[] {
  const clear = ({ x, y }: Perch): boolean =>
    !keepOut.some((box) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom)
  const { flat, round } = topEdges(field)
  const flatEdges = flat.filter(clear)
  if (count === 0) return []
  const perches = spread(flatEdges, count, spacing, phase)
  if (perches.length === count) return perches
  const tight = packed(flatEdges, spacing)
  const flatBest = tight.length > perches.length ? tight : perches
  return packed(round.filter(clear), spacing, flatBest).slice(0, count)
}
