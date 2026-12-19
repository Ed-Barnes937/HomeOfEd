export interface SandGrid {
  columns: number
  rows: number
  sand: Uint8Array
  solid: Uint8Array
}

export interface Activity {
  from: Int16Array
  to: Int16Array
}

const FLOOR_LEAK = 0.035

const idleActivity = (rows: number): Activity => ({
  from: new Int16Array(rows).fill(0x7fff),
  to: new Int16Array(rows).fill(-1),
})

export function createActivity({ columns, rows }: SandGrid): Activity {
  return { from: new Int16Array(rows), to: new Int16Array(rows).fill(columns - 1) }
}

export function isSettled({ from, to }: Activity): boolean {
  for (let y = 0; y < from.length; y++) if (from[y]! <= to[y]!) return false
  return true
}

export function activeRows({ from, to }: Activity): { first: number; last: number } | null {
  let first = -1
  let last = -1
  for (let y = 0; y < from.length; y++) {
    if (from[y]! > to[y]!) continue
    if (first < 0) first = y
    last = y
  }
  return first < 0 ? null : { first, last }
}

export function wake(activity: Activity, grid: SandGrid, x0: number, x1: number, y: number): void {
  for (let row = Math.max(0, y - 1); row <= Math.min(grid.rows - 1, y + 1); row++) {
    activity.from[row] = Math.max(0, Math.min(activity.from[row]!, x0 - 1))
    activity.to[row] = Math.min(grid.columns - 1, Math.max(activity.to[row]!, x1 + 1))
  }
}

export function stepSand(grid: SandGrid, activity: Activity, random: () => number): Activity {
  const { columns, rows, sand, solid } = grid
  const next = idleActivity(rows)
  const empty = (i: number): boolean => sand[i] === 0 && solid[i] === 0
  for (let y = rows - 2; y >= 0; y--) {
    const from = activity.from[y]!
    const to = activity.to[y]!
    if (from > to) continue
    const rightward = random() < 0.5
    for (let k = from; k <= to; k++) {
      const x = rightward ? k : from + to - k
      const i = y * columns + x
      const grain = sand[i]!
      if (grain === 0) continue
      const below = i + columns
      let target = -1
      if (empty(below)) target = below
      else {
        const d = random() < 0.5 ? -1 : 1
        if (x + d >= 0 && x + d < columns && empty(below + d) && empty(i + d)) target = below + d
        else if (x - d >= 0 && x - d < columns && empty(below - d) && empty(i - d))
          target = below - d
      }
      if (target < 0) continue
      sand[target] = grain
      sand[i] = 0
      const landed = target - below + x
      wake(next, grid, Math.min(x, landed), Math.max(x, landed), y)
      wake(next, grid, landed, landed, y + 1)
    }
  }
  return next
}

export function pour(
  grid: SandGrid,
  activity: Activity,
  x: number,
  y: number,
  grain: number,
): boolean {
  if (x < 0 || x >= grid.columns || y < 0 || y >= grid.rows) return false
  const i = y * grid.columns + x
  if (grid.sand[i] !== 0 || grid.solid[i] !== 0) return false
  grid.sand[i] = grain
  wake(activity, grid, x, x, y)
  return true
}

export function leakFloor(
  grid: SandGrid,
  activity: Activity,
  random: () => number,
  chance = FLOOR_LEAK,
): Activity {
  const floor = (grid.rows - 1) * grid.columns
  for (let x = 0; x < grid.columns; x++) {
    if (grid.sand[floor + x] === 0 || random() >= chance) continue
    grid.sand[floor + x] = 0
    wake(activity, grid, x, x, grid.rows - 1)
  }
  return activity
}
