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
