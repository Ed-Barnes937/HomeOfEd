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

const topEdges = (field: PerchField): Perch[] => {
  const { cell, columns, rows, solid } = field
  const edges: Perch[] = []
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
      const flat = [column - 1, column + 1].every(
        (side) => Math.abs((tops.get(side) ?? -Infinity) - row) <= FLAT,
      )
      if (flat) edges.push({ x: (column + 0.5) * cell, y: row * cell })
    }
    bandTop = bandBottom
  }
  return edges
}

export function placePerches(
  field: PerchField,
  count: number,
  spacing: number,
  phase: number,
  keepOut: readonly KeepOut[] = [],
): Perch[] {
  const edges = topEdges(field).filter(
    ({ x, y }) =>
      !keepOut.some((box) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom),
  )
  if (edges.length === 0 || count === 0) return []
  const stride = edges.length / Math.min(count, edges.length)
  const perches: Perch[] = []
  const roomy = (edge: Perch): boolean =>
    perches.every((perch) => Math.hypot(perch.x - edge.x, perch.y - edge.y) >= spacing)
  let next = 0
  for (let k = 0; k < count; k++) {
    let index = Math.max(next, Math.floor((k + phase) * stride))
    while (index < edges.length && !roomy(edges[index]!)) index++
    if (index >= edges.length) break
    perches.push(edges[index]!)
    next = index + 1
  }
  return perches
}
