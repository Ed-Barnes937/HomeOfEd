import { describe, expect, it } from 'vitest'

import { foePresets } from './foePresets.ts'
import { createGame } from './game.ts'
import type { Cut, PlanetId } from './game.ts'
import { PickController } from './pickController.ts'
import type { Tap, TapResult } from './pickController.ts'

const A = 0
const B = 1
const NEUTRAL = 2
const FOE = 3
const ONE_SHIP = 4

function board(cut: Cut = 4) {
  return createGame(
    {
      cut,
      readout: 'ships',
      planets: [
        { x: 0.1, y: 0.2, radius: 16, owner: 'you', ships: 20 },
        { x: 0.1, y: 0.8, radius: 16, owner: 'you', ships: 10 },
        { x: 0.5, y: 0.5, radius: 16, owner: 'neutral', ships: 5 },
        { x: 0.9, y: 0.5, radius: 16, owner: 'foe', ships: 5 },
        { x: 0.5, y: 0.1, radius: 16, owner: 'you', ships: 1 },
      ],
    },
    1,
  )
}

const planet = (id: PlanetId, slice?: number): Tap =>
  slice === undefined ? { kind: 'planet', planet: id } : { kind: 'planet', planet: id, slice }
const space: Tap = { kind: 'space' }

interface Row {
  does: string
  taps: Tap[]
  result: TapResult
  selected: PlanetId | null
  pick: number[]
  fleets?: { from: PlanetId; to: PlanetId; ships: number }[]
}

const rows: Row[] = [
  { does: 'selects your planet', taps: [planet(A)], result: 'selected', selected: A, pick: [] },
  {
    does: 'ignores a neutral with nothing selected',
    taps: [planet(NEUTRAL)],
    result: 'ignored',
    selected: null,
    pick: [],
  },
  {
    does: 'ignores the foe with nothing selected',
    taps: [planet(FOE)],
    result: 'ignored',
    selected: null,
    pick: [],
  },
  {
    does: 'ignores empty space with nothing selected',
    taps: [space],
    result: 'ignored',
    selected: null,
    pick: [],
  },
  {
    does: 'toggles a slice on',
    taps: [planet(A), planet(A, 1)],
    result: 'toggled',
    selected: A,
    pick: [1],
  },
  {
    does: 'toggles slices on in any combination',
    taps: [planet(A), planet(A, 3), planet(A, 1)],
    result: 'toggled',
    selected: A,
    pick: [1, 3],
  },
  {
    does: 'toggles a slice back off',
    taps: [planet(A), planet(A, 1), planet(A, 2), planet(A, 1)],
    result: 'toggled',
    selected: A,
    pick: [2],
  },
  {
    does: 'sends a pick to a neutral, clears the pick and keeps the planet selected',
    taps: [planet(A), planet(A, 0), planet(NEUTRAL)],
    result: 'sent',
    selected: A,
    pick: [],
    fleets: [{ from: A, to: NEUTRAL, ships: 5 }],
  },
  {
    does: 'sends a pick to the foe',
    taps: [planet(A), planet(A, 0), planet(A, 1), planet(A, 2), planet(FOE)],
    result: 'sent',
    selected: A,
    pick: [],
    fleets: [{ from: A, to: FOE, ships: 15 }],
  },
  {
    does: 'reinforces your other planet with a non-empty pick',
    taps: [planet(A), planet(A, 0), planet(A, 2), planet(B)],
    result: 'sent',
    selected: A,
    pick: [],
    fleets: [{ from: A, to: B, ships: 10 }],
  },
  {
    does: 'switches to your other planet with an empty pick',
    taps: [planet(A), planet(B)],
    result: 'switched',
    selected: B,
    pick: [],
  },
  {
    does: 'switches after toggling the pick back to empty',
    taps: [planet(A), planet(A, 0), planet(A, 0), planet(B)],
    result: 'switched',
    selected: B,
    pick: [],
  },
  {
    does: 'ignores a neutral with an empty pick',
    taps: [planet(A), planet(NEUTRAL)],
    result: 'ignored',
    selected: A,
    pick: [],
  },
  {
    does: 'refuses a pick worth 0 ships and keeps it',
    taps: [planet(ONE_SHIP), planet(ONE_SHIP, 0), planet(NEUTRAL)],
    result: 'refused',
    selected: ONE_SHIP,
    pick: [0],
    fleets: [],
  },
  {
    does: 'deselects on empty space',
    taps: [planet(A), space],
    result: 'deselected',
    selected: null,
    pick: [],
  },
  {
    does: 'deselects on empty space and drops the pick',
    taps: [planet(A), planet(A, 0), space],
    result: 'deselected',
    selected: null,
    pick: [],
  },
  {
    does: 'starts a fresh pick on a planet selected again',
    taps: [planet(A), planet(A, 0), space, planet(A)],
    result: 'selected',
    selected: A,
    pick: [],
  },
]

describe('toggle picking', () => {
  it.each(rows)('$does', ({ taps, result, selected, pick, fleets }) => {
    const game = board()
    const picker = new PickController(game)

    const results = taps.map((t) => picker.tap(t))

    expect(results.at(-1)).toBe(result)
    expect(picker.selected).toBe(selected)
    expect(picker.pick).toEqual(pick)
    if (fleets) {
      expect(game.fleets.map(({ from, to, ships }) => ({ from, to, ships }))).toEqual(fleets)
    }
  })

  it('values the pick as the same fraction of the planet as it grows', () => {
    const game = board()
    const picker = new PickController(game)
    expect(picker.pickValue).toBe(0)

    picker.tap(planet(A))
    picker.tap(planet(A, 0))
    picker.tap(planet(A, 1))
    expect(picker.pickValue).toBe(10)

    game.step(2)
    expect(picker.pickValue).toBe(11)
  })

  it('drops the selection and the pick once the game is won', () => {
    const game = createGame(
      {
        cut: 4,
        readout: 'ships',
        planets: [
          { x: 0.1, y: 0.5, radius: 16, owner: 'you', ships: 40 },
          { x: 0.2, y: 0.5, radius: 16, owner: 'neutral', ships: 1 },
        ],
      },
      1,
    )
    const picker = new PickController(game)
    picker.tap(planet(0))
    picker.tap(planet(0, 0))
    picker.tap(planet(1))
    picker.tap(planet(0, 2))
    while (game.outcome === 'playing') game.step(0.1)

    expect(picker.selected).toBeNull()
    expect(picker.pick).toEqual([])
    expect(picker.pickValue).toBe(0)
  })

  it('drops the selection and the pick when the selected planet is captured, and stays dropped', () => {
    const game = createGame(
      {
        cut: 4,
        readout: 'ships',
        planets: [
          { x: 0.1, y: 0.5, radius: 16, owner: 'you', ships: 8 },
          { x: 0.2, y: 0.5, radius: 16, owner: 'foe', ships: 40 },
          { x: 0.9, y: 0.5, radius: 16, owner: 'you', ships: 80 },
        ],
        foe: { ...foePresets.gentle, thinkInterval: 1000, jitter: 0, fewestShips: 1, share: 1 },
      },
      1,
    )
    const picker = new PickController(game)
    picker.tap(planet(0))
    picker.tap(planet(0, 0))
    game.send(1, 0, 4)
    expect(picker.selected).toBe(0)

    game.step(2)
    expect(game.planet(0).owner).toBe('foe')
    expect(picker.selected).toBeNull()
    expect(picker.pick).toEqual([])
    expect(picker.pickValue).toBe(0)

    game.send(2, 0, 4)
    game.step(9)
    expect(game.planet(0).owner).toBe('you')
    expect(picker.selected).toBeNull()
  })
})

describe('count-up picking', () => {
  const countUp = (game = board()) => new PickController(game, 'count-up')

  interface CountRow {
    does: string
    taps: Tap[]
    result: TapResult
    selected: PlanetId | null
    pick: number[]
    fleets?: { from: PlanetId; to: PlanetId; ships: number }[]
  }
  const rows: CountRow[] = [
    {
      does: 'the first tap selects and picks one slice',
      taps: [planet(A)],
      result: 'selected',
      selected: A,
      pick: [0],
    },
    {
      does: 'a second tap adds the next slice clockwise from the top',
      taps: [planet(A), planet(A, 2)],
      result: 'toggled',
      selected: A,
      pick: [0, 1],
    },
    {
      does: 'the slice tapped does not matter',
      taps: [planet(A), planet(A, 3), planet(A, 0)],
      result: 'toggled',
      selected: A,
      pick: [0, 1, 2],
    },
    {
      does: 'the whole pie is four taps on a quarters planet',
      taps: [planet(A), planet(A), planet(A), planet(A)],
      result: 'toggled',
      selected: A,
      pick: [0, 1, 2, 3],
    },
    {
      does: 'a tap past the whole empties the pick but keeps the selection',
      taps: [planet(A), planet(A), planet(A), planet(A), planet(A)],
      result: 'toggled',
      selected: A,
      pick: [],
    },
    {
      does: 'counting starts again after the wrap',
      taps: [planet(A), planet(A), planet(A), planet(A), planet(A), planet(A)],
      result: 'toggled',
      selected: A,
      pick: [0],
    },
    {
      does: 'a tap on another planet sends the pick',
      taps: [planet(A), planet(A), planet(NEUTRAL)],
      result: 'sent',
      selected: A,
      pick: [],
      fleets: [{ from: A, to: NEUTRAL, ships: 10 }],
    },
    {
      does: 'a tap on another own planet reinforces it with a non-empty pick',
      taps: [planet(A), planet(B)],
      result: 'sent',
      selected: A,
      pick: [],
      fleets: [{ from: A, to: B, ships: 5 }],
    },
    {
      does: 'a tap on another own planet switches when the pick is empty',
      taps: [planet(A), planet(A), planet(A), planet(A), planet(A), planet(B)],
      result: 'switched',
      selected: B,
      pick: [0],
    },
    {
      does: 'a tap on a neutral with an empty pick does nothing',
      taps: [planet(A), planet(A), planet(A), planet(A), planet(A), planet(NEUTRAL)],
      result: 'ignored',
      selected: A,
      pick: [],
    },
    {
      does: 'a tap on empty space deselects',
      taps: [planet(A), planet(A), space],
      result: 'deselected',
      selected: null,
      pick: [],
    },
    {
      does: 'a tap on a neutral with nothing selected is ignored',
      taps: [planet(NEUTRAL)],
      result: 'ignored',
      selected: null,
      pick: [],
    },
  ]

  it.each(rows)('$does', ({ taps, result, selected, pick, fleets }) => {
    const game = board()
    const picker = countUp(game)

    const results = taps.map((t) => picker.tap(t))

    expect(results.at(-1)).toBe(result)
    expect(picker.selected).toBe(selected)
    expect(picker.pick).toEqual(pick)
    if (fleets) {
      expect(game.fleets.map(({ from, to, ships }) => ({ from, to, ships }))).toEqual(fleets)
    }
  })

  it('a switch picks one slice of the new planet on its first tap', () => {
    const picker = countUp()
    picker.tap(planet(A))
    picker.tap(planet(A))
    picker.tap(planet(A))
    picker.tap(planet(A))
    picker.tap(planet(A))
    picker.tap(planet(B))
    picker.tap(planet(B))
    expect(picker.pick).toEqual([0, 1])
  })

  it('changing mode keeps the selection and clears the pick', () => {
    const picker = countUp()
    picker.tap(planet(A))
    picker.setMode('toggle')
    expect(picker.mode).toBe('toggle')
    expect(picker.selected).toBe(A)
    expect(picker.pick).toEqual([])
    expect(picker.tap(planet(A, 1))).toBe('toggled')
    expect(picker.pick).toEqual([1])
  })
})

describe.each(['toggle', 'count-up'] as const)('pick shortcuts in %s picking', (mode) => {
  it.each([
    { cut: 2, half: [0] },
    { cut: 3, half: [0, 1] },
    { cut: 4, half: [0, 1] },
    { cut: 8, half: [0, 1, 2, 3] },
  ] as const)('half of cut $cut rounds up to whole slices: $half', ({ cut, half }) => {
    const picker = new PickController(board(cut), mode)

    expect(picker.tap(planet(A), 'half')).toBe('selected')
    expect(picker.selected).toBe(A)
    expect(picker.pick).toEqual(half)
  })

  it('all picks every slice in one tap, ready to send', () => {
    const game = board()
    const picker = new PickController(game, mode)

    expect(picker.tap(planet(A), 'all')).toBe('selected')
    expect(picker.pick).toEqual([0, 1, 2, 3])
    expect(picker.tap(planet(FOE))).toBe('sent')
    expect(game.fleets.map(({ ships }) => ships)).toEqual([20])
  })

  it('replaces the pick on the selected planet, and repeating it changes nothing', () => {
    const picker = new PickController(board(), mode)
    picker.tap(planet(A))
    picker.tap(planet(A, 3))

    expect(picker.tap(planet(A, 3), 'half')).toBe('toggled')
    expect(picker.pick).toEqual([0, 1])
    picker.tap(planet(A, 3), 'half')
    expect(picker.pick).toEqual([0, 1])
    picker.tap(planet(A, 3), 'all')
    expect(picker.pick).toEqual([0, 1, 2, 3])
  })

  it('moves to your other planet instead of reinforcing it', () => {
    const game = board()
    const picker = new PickController(game, mode)
    picker.tap(planet(A), 'all')

    expect(picker.tap(planet(B), 'all')).toBe('switched')
    expect(picker.selected).toBe(B)
    expect(picker.pick).toEqual([0, 1, 2, 3])
    expect(game.fleets).toEqual([])
  })

  it('is a plain tap on a planet that is not yours, and on empty space', () => {
    const game = board()
    const picker = new PickController(game, mode)

    expect(picker.tap(planet(FOE), 'all')).toBe('ignored')
    picker.tap(planet(A), 'half')
    expect(picker.tap(planet(FOE), 'all')).toBe('sent')
    expect(game.fleets.map(({ ships }) => ships)).toEqual([10])
    expect(picker.tap(space, 'all')).toBe('deselected')
  })
})
