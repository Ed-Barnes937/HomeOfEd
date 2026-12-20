import { describe, expect, it } from 'vitest'

import {
  activeRows,
  createActivity,
  isSettled,
  leakFloor,
  pour,
  type SandGrid,
  stepSand,
} from './sandSim.ts'

const gridOf = (picture: string[]): SandGrid => {
  const columns = picture[0]!.length
  const cells = picture.join('')
  return {
    columns,
    rows: picture.length,
    sand: Uint8Array.from(cells, (ch) => (/[1-4]/.test(ch) ? Number(ch) : 0)),
    solid: Uint8Array.from(cells, (ch) => (ch === '#' ? 1 : 0)),
  }
}

const pictureOf = ({ columns, sand, solid }: SandGrid): string[] =>
  Array.from({ length: sand.length / columns }, (_, y) =>
    Array.from({ length: columns }, (_, x) => {
      const i = y * columns + x
      return solid[i] ? '#' : sand[i] ? String(sand[i]) : '.'
    }).join(''),
  )

const runToRest = (grid: SandGrid, random: () => number = () => 0.25): number => {
  let activity = createActivity(grid)
  for (let steps = 1; steps <= 500; steps++) {
    activity = stepSand(grid, activity, random)
    if (isSettled(activity)) return steps
  }
  throw new Error('sand never settled')
}

describe('the sand step', () => {
  it('drops a grain one cell per step', () => {
    const grid = gridOf(['.2.', '...', '...'])

    stepSand(grid, createActivity(grid), () => 0.25)

    expect(pictureOf(grid)).toEqual(['...', '.2.', '...'])
  })

  it('lands a grain on a solid ledge and leaves it there', () => {
    const grid = gridOf(['..3..', '.....', '.....', '.###.', '.....'])

    runToRest(grid)

    expect(pictureOf(grid)).toEqual(['.....', '.....', '..3..', '.###.', '.....'])
  })

  it('piles a column of grains into a heap on the floor', () => {
    const grid = gridOf(['..1..', '..1..', '..1..', '..1..', '.....', '.....'])

    runToRest(grid)

    expect(pictureOf(grid).slice(4)).toEqual(['..1..', '.111.'])
  })

  it('heaps grains on a letter and spills the rest to the floor, every grain held up', () => {
    const grid = gridOf([
      '...1...',
      '...1...',
      '...1...',
      '...1...',
      '.......',
      '..###..',
      '.......',
    ])

    runToRest(grid, () => 0.6)

    const picture = pictureOf(grid)
    const grains = picture.join('').split('1').length - 1
    expect(grains).toBe(4)
    expect(picture[4]).toBe('...1...')
    for (let y = 0; y < picture.length - 1; y++)
      for (let x = 0; x < 7; x++)
        if (picture[y]![x] === '1') expect(picture[y + 1]![x]).not.toBe('.')
  })

  it('never lets a grain squeeze diagonally between two solid cells', () => {
    const grid = gridOf(['.1.', '#.#', '##.'])

    runToRest(grid)

    expect(pictureOf(grid)).toEqual(['...', '#1#', '##.'])
  })

  it('comes to rest and then reports nothing left to move', () => {
    const grid = gridOf(['.1.1.', '..2..', '.....', '.....'])
    const steps = runToRest(grid)
    const rested = pictureOf(grid)

    const activity = stepSand(grid, createActivity(grid), () => 0.75)

    expect(steps).toBeLessThan(10)
    expect(isSettled(activity)).toBe(true)
    expect(pictureOf(grid)).toEqual(rested)
  })

  it('skips the rows and columns that nothing disturbed', () => {
    const grid = gridOf(['1...1', '.....', '.....'])
    const activity = createActivity(grid)
    activity.from.fill(3)

    stepSand(grid, activity, () => 0.25)

    expect(pictureOf(grid)).toEqual(['1....', '....1', '.....'])
  })

  it('pours a grain only into an empty cell inside the grid, and wakes it', () => {
    const grid = gridOf(['.#.', '...', '...'])
    const activity = stepSand(grid, createActivity(grid), () => 0.25)

    const poured = [
      pour(grid, activity, 1, 0, 2),
      pour(grid, activity, 2, 0, 3),
      pour(grid, activity, 5, 0, 1),
    ]
    stepSand(grid, activity, () => 0.25)

    expect(poured).toEqual([false, true, false])
    expect(pictureOf(grid)).toEqual(['.#.', '..3', '...'])
  })

  it('lets grains on the floor row drain away so the floor never fills', () => {
    const grid = gridOf(['.1.', '.1.', '111'])

    stepSand(
      grid,
      leakFloor(grid, createActivity(grid), () => 0),
      () => 0.25,
    )

    expect(pictureOf(grid)).toEqual(['...', '.1.', '.1.'])
  })

  it('names the first and last rows a step touched, so only those get repainted', () => {
    const grid = gridOf(['.....', '..1..', '.....', '.....', '.....'])

    const activity = stepSand(grid, createActivity(grid), () => 0.25)

    expect(activeRows(activity)).toEqual({ first: 0, last: 3 })
    expect(
      activeRows(stepSand(gridOf(['...']), createActivity(gridOf(['...'])), () => 0)),
    ).toBeNull()
  })
})
