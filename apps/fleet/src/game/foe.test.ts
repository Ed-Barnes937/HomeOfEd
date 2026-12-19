import { describe, expect, it } from 'vitest'

import { foeSends, foeSlices } from './foe.ts'
import type { FoeSettings } from './foe.ts'
import { foePresets, foeStrengths } from './foePresets.ts'
import { createGame, FLEET_SPEED } from './game.ts'
import type { Cut, Fleet, Game, Level, LevelPlanet, Owner, Planet } from './game.ts'

const eager: FoeSettings = {
  thinkInterval: 4,
  jitter: 0,
  fewestShips: 10,
  share: 0.5,
  targeting: 'nearest',
  reinforce: false,
  justEnough: false,
  keepsASlice: false,
  moves: 'every-planet',
  reach: null,
  fullness: 0,
}

const you: LevelPlanet = { x: 0.1, y: 0.5, radius: 16, owner: 'you', ships: 20 }

function level(planets: LevelPlanet[], foe: FoeSettings | null = eager, cut: Cut = 2): Level {
  return { cut, readout: 'ships', planets, foe: foe ?? undefined }
}

function foePlanet(x: number, ships: number, y = 0.5): LevelPlanet {
  return { x, y, radius: 16, owner: 'foe', ships }
}

function foeFleets(game: Game) {
  return game.fleets.filter((f) => f.owner === 'foe')
}

describe('the foe acts on its think interval', () => {
  it('sends nothing before the first think and sends after it', () => {
    const game = createGame(level([you, foePlanet(0.9, 30)]), 1)

    game.step(3.9)
    expect(foeFleets(game)).toEqual([])

    game.step(0.2)
    expect(foeFleets(game)).toHaveLength(1)
  })

  it('thinks again one interval later', () => {
    const game = createGame(level([you, foePlanet(0.9, 60)]), 1)

    game.step(4.1)
    expect(game.planet(1).ships).toBe(30)
    game.step(4)

    expect(game.planet(1).ships).toBe(15)
  })

  it('moves each think by a seeded jitter around the interval', () => {
    const jittery = { ...eager, jitter: 0.5 }
    const firstSendTimes = [1, 2, 3, 4, 5, 6].map((seed) => {
      const game = createGame(level([you, foePlanet(0.9, 30)], jittery), seed)
      let seconds = 0
      while (foeFleets(game).length === 0 && seconds < 10) {
        game.step(0.05)
        seconds += 0.05
      }
      return seconds
    })

    for (const seconds of firstSendTimes) {
      expect(seconds).toBeGreaterThanOrEqual(2)
      expect(seconds).toBeLessThanOrEqual(6.1)
    }
    expect(new Set(firstSendTimes.map((s) => s.toFixed(2))).size).toBeGreaterThan(1)

    const again = createGame(level([you, foePlanet(0.9, 30)], jittery), 3)
    again.step(10)
    const same = createGame(level([you, foePlanet(0.9, 30)], jittery), 3)
    same.step(10)
    expect(again.fleets).toEqual(same.fleets)
  })
})

describe('the foe only acts from planets with its fewest ships', () => {
  it('leaves a planet below the fewest alone and sends from one at or above it', () => {
    const game = createGame(
      level([you, foePlanet(0.9, 9.2, 0.2), foePlanet(0.9, 20, 0.8)], {
        ...eager,
        thinkInterval: 0.5,
        fewestShips: 10,
      }),
      1,
    )

    game.step(0.55)

    expect(foeFleets(game).map((f) => f.from)).toEqual([2])
  })

  it('never acts when the level has no foe settings', () => {
    const game = createGame(level([you, foePlanet(0.9, 60)], null), 1)

    game.step(30)

    expect(foeFleets(game)).toEqual([])
  })
})

describe('what the foe sends', () => {
  it('sends its share rounded to a pick the cut allows, at the nearest planet that is not its own', () => {
    const game = createGame(
      level(
        [
          you,
          foePlanet(0.9, 40),
          { x: 0.7, y: 0.5, radius: 16, owner: 'neutral', ships: 3 },
          foePlanet(0.8, 40, 0.9),
        ],
        { ...eager, share: 0.4 },
        4,
      ),
      1,
    )

    game.step(4.1)

    const fromFirst = foeFleets(game).find((f) => f.from === 1)
    expect(fromFirst).toMatchObject({ to: 2, ships: 20 })
  })

  it('always sends at least one slice', () => {
    const game = createGame(level([you, foePlanet(0.9, 40)], { ...eager, share: 0.01 }, 8), 1)

    game.step(4.1)

    expect(foeFleets(game)[0]?.ships).toBe(5)
  })
})

describe('won and lost', () => {
  const idleFoe: FoeSettings = { ...eager, thinkInterval: 1000 }

  it('is won once the foe has no planets and no fleets, whatever neutrals remain', () => {
    const game = createGame(
      level(
        [
          { ...you, ships: 40 },
          foePlanet(0.5, 2),
          { x: 0.9, y: 0.1, radius: 16, owner: 'neutral', ships: 50 },
        ],
        idleFoe,
      ),
      1,
    )
    game.send(0, 1, 2)
    expect(game.outcome).toBe('playing')

    game.step(5)

    expect(game.planet(1).owner).toBe('you')
    expect(game.outcome).toBe('won')
  })

  it('keeps the game going while the foe has a fleet in flight, though it has no planets', () => {
    const game = createGame(
      level(
        [
          { ...you, ships: 40 },
          foePlanet(0.25, 1),
          { x: 0.95, y: 0.5, radius: 16, owner: 'neutral', ships: 50 },
        ],
        idleFoe,
      ),
      1,
    )
    game.send(1, 2, 2)
    game.send(0, 1, 2)

    game.step(2.5)
    expect(game.planet(1).owner).toBe('you')
    expect(foeFleets(game)).toHaveLength(1)
    expect(game.outcome).toBe('playing')

    game.step(6)
    expect(foeFleets(game)).toEqual([])
    expect(game.outcome).toBe('won')
  })

  it('is lost once you have no planets and no fleets', () => {
    const game = createGame(
      level(
        [{ ...you, ships: 2 }, foePlanet(0.3, 40), { ...foePlanet(0.9, 0), ships: 0 }],
        idleFoe,
      ),
      1,
    )
    game.send(1, 0, 2)

    game.step(4)

    expect(game.planet(0).owner).toBe('foe')
    expect(game.outcome).toBe('lost')
  })

  it('does not lose while your fleet is still in flight with no planets left', () => {
    const game = createGame(
      level([{ ...you, ships: 10 }, foePlanet(0.15, 40), foePlanet(0.9, 5)], idleFoe),
      1,
    )
    game.send(0, 2, 2)
    game.send(1, 0, 2)

    game.step(1)

    expect(game.planet(0).owner).toBe('foe')
    expect(game.fleets.some((f) => f.owner === 'you')).toBe(true)
    expect(game.outcome).toBe('playing')
  })

  it('stops the game once it is lost', () => {
    const game = createGame(level([{ ...you, ships: 2 }, foePlanet(0.12, 40)], idleFoe), 1)
    game.send(1, 0, 2)
    game.step(2)
    const ships = game.planet(0).ships

    game.step(10)

    expect(game.outcome).toBe('lost')
    expect(game.planet(0).ships).toBe(ships)
  })
})

describe('arrival order', () => {
  it('settles fleets landing on one planet in the order they arrive, not the order they were sent', () => {
    const game = createGame(
      level(
        [
          { x: 0.2005, y: 0.5, radius: 16, owner: 'you', ships: 6 },
          { x: 0.8, y: 0.5, radius: 16, owner: 'foe', ships: 8 },
          { x: 0.5, y: 0.5, radius: 16, owner: 'neutral', ships: 5 },
        ],
        { ...eager, thinkInterval: 1000 },
      ),
      1,
    )
    game.send(1, 2, 1)
    game.send(0, 2, 1)

    game.step(2.4)

    expect(game.fleets).toEqual([])
    expect(game.planet(2)).toMatchObject({ owner: 'foe', ships: 2 })
  })
})

function board(...specs: [Owner, number, number, number?][]): Planet[] {
  return specs.map(([owner, x, ships, y], id) => ({
    id,
    x,
    y: y ?? 0,
    radius: 16,
    owner,
    ships,
    capacity: 24,
  }))
}

function incoming(to: number, ships: number): Fleet {
  return { from: 0, to, owner: 'you', ships, x: 0, y: 0, progress: 0.5 }
}

describe('a simple foe rounds its share to the nearest allowed pick', () => {
  it.each([
    [3, 0.4, 1],
    [3, 0.6, 2],
    [3, 0.9, 3],
    [8, 0.45, 4],
    [4, 0.1, 1],
  ] as const)(
    'with thirds and finer cuts: cut %i, share %f sends %i slices',
    (cut, share, slices) => {
      expect(foeSlices(share, cut)).toBe(slices)
    },
  )
})

describe('each targeting rule', () => {
  const planets = board(
    ['foe', 0, 40],
    ['neutral', 100, 30],
    ['neutral', 200, 4],
    ['you', 300, 12],
    ['neutral', 150, 8],
  )

  it("nearest picks the closest planet that is not the foe's", () => {
    const [send] = foeSends(planets, [], 2, { ...eager, targeting: 'nearest' })
    expect(send?.to).toBe(1)
  })

  it('weakest picks the planet with the fewest ships', () => {
    const [send] = foeSends(planets, [], 2, { ...eager, targeting: 'weakest' })
    expect(send?.to).toBe(2)
  })

  it('takeable picks the nearest planet its send would take', () => {
    const [send] = foeSends(planets, [], 2, { ...eager, targeting: 'takeable' })
    expect(send?.to).toBe(4)
  })

  it('biggest picks the planet with the most ships that its send would take', () => {
    const [send] = foeSends(planets, [], 2, { ...eager, targeting: 'biggest' })
    expect(send?.to).toBe(3)
  })

  it('biggest takes the nearer of two equal planets', () => {
    const twins = board(
      ['foe', 0, 40],
      ['neutral', 300, 10],
      ['neutral', 200, 10],
      ['neutral', 50, 4],
    )
    expect(foeSends(twins, [], 2, { ...eager, targeting: 'biggest' })).toEqual([
      { from: 0, to: 2, slices: 1 },
    ])
  })

  it('biggest holds back when nothing can be taken', () => {
    const strong = board(['foe', 0, 20], ['you', 100, 50])
    expect(foeSends(strong, [], 2, { ...eager, targeting: 'biggest' })).toEqual([])
  })

  it('takeable holds back when nothing can be taken', () => {
    const strong = board(['foe', 0, 20], ['you', 100, 50])
    expect(foeSends(strong, [], 2, { ...eager, targeting: 'takeable' })).toEqual([])
  })
})

describe('a just-enough foe', () => {
  const settings: FoeSettings = { ...eager, justEnough: true, share: 1 }

  it('sends the smallest pick that takes the target', () => {
    const planets = board(['foe', 0, 40], ['neutral', 100, 12])
    expect(foeSends(planets, [], 8, settings)).toEqual([{ from: 0, to: 1, slices: 3 }])
  })

  it('needs more than the target holds, not merely as many', () => {
    const planets = board(['foe', 0, 40], ['neutral', 100, 20])
    expect(foeSends(planets, [], 2, settings)).toEqual([{ from: 0, to: 1, slices: 2 }])
    const weaker = board(['foe', 0, 40], ['neutral', 100, 19])
    expect(foeSends(weaker, [], 2, settings)).toEqual([{ from: 0, to: 1, slices: 1 }])
  })

  it('sends nothing when even the whole planet would not take it', () => {
    const planets = board(['foe', 0, 20], ['neutral', 100, 30])
    expect(foeSends(planets, [], 4, settings)).toEqual([])
  })

  it('counts what your planet grows while its fleet flies there', () => {
    const twoSecondsAway = 2 * FLEET_SPEED
    const planets = board(['foe', 0, 40], ['you', twoSecondsAway, 14])
    expect(foeSends(planets, [], 8, settings)).toEqual([{ from: 0, to: 1, slices: 4 }])
  })

  it('counts that growth only up to the capacity of your planet', () => {
    const twoSecondsAway = 2 * FLEET_SPEED
    const planets = board(['foe', 0, 40], ['you', twoSecondsAway, 23])
    expect(foeSends(planets, [], 8, settings)).toEqual([{ from: 0, to: 1, slices: 5 }])
  })
})

describe('a foe that keeps a slice', () => {
  it('never sends a whole planet to take a target', () => {
    const settings: FoeSettings = { ...eager, justEnough: true, keepsASlice: true }
    const planets = board(['foe', 0, 40], ['neutral', 100, 35])
    expect(foeSends(planets, [], 4, settings)).toEqual([])
  })

  it('sends a share of the whole as one slice short of the whole', () => {
    const settings: FoeSettings = { ...eager, share: 1, keepsASlice: true }
    const planets = board(['foe', 0, 40], ['neutral', 100, 5])
    expect(foeSends(planets, [], 4, settings)).toEqual([{ from: 0, to: 1, slices: 3 }])
  })

  it('never sends a whole planet to save another', () => {
    const settings: FoeSettings = { ...eager, reinforce: true, justEnough: true, keepsASlice: true }
    const planets = board(['you', 500, 20], ['foe', 0, 10], ['foe', 100, 20])
    expect(foeSends(planets, [incoming(1, 28)], 2, settings)).toEqual([])
  })
})

describe('a reinforcing foe', () => {
  const settings: FoeSettings = { ...eager, reinforce: true }

  it('moves ships to a planet with an incoming fleet that would take it', () => {
    const planets = board(['you', 500, 20], ['foe', 0, 10], ['foe', 100, 40], ['neutral', 300, 5])
    const sends = foeSends(planets, [incoming(1, 15)], 2, settings)
    expect(sends).toEqual([{ from: 2, to: 1, slices: 1 }])
  })

  it('leaves a planet alone when the incoming fleet would not take it', () => {
    const planets = board(['you', 500, 20], ['foe', 0, 30], ['foe', 100, 40])
    const sends = foeSends(planets, [incoming(1, 15)], 2, settings)
    expect(sends.every((s) => s.to !== 1)).toBe(true)
  })

  it('does nothing of the kind when it does not reinforce', () => {
    const planets = board(['you', 500, 20], ['foe', 0, 10], ['foe', 100, 40])
    const sends = foeSends(planets, [incoming(1, 15)], 2, { ...eager, reinforce: false })
    expect(sends.every((s) => s.to !== 1)).toBe(true)
  })

  it('a just-enough reinforcer sends the smallest pick that saves the planet', () => {
    const planets = board(['you', 500, 20], ['foe', 0, 10], ['foe', 100, 40])
    const sends = foeSends(planets, [incoming(1, 15)], 8, { ...settings, justEnough: true })
    expect(sends).toEqual([{ from: 2, to: 1, slices: 1 }])
  })

  it('does not reinforce a planet its own fleet in flight already covers', () => {
    const planets = board(['you', 500, 20], ['foe', 0, 10], ['foe', 100, 40])
    const covering: Fleet = { ...incoming(1, 5), owner: 'foe', from: 2 }
    const sends = foeSends(planets, [incoming(1, 15), covering], 2, settings)
    expect(sends.every((s) => s.to !== 1)).toBe(true)
  })
})

describe('an every-planet foe', () => {
  it('sends from each of its planets each think', () => {
    const planets = board(['foe', 0, 20], ['neutral', 100, 4], ['foe', 300, 36], ['foe', 600, 30])
    expect(foeSends(planets, [], 2, eager)).toEqual([
      { from: 0, to: 1, slices: 1 },
      { from: 2, to: 1, slices: 1 },
      { from: 3, to: 1, slices: 1 },
    ])
  })
})

describe('a one-move foe', () => {
  const oneMove: FoeSettings = { ...eager, moves: 'one' }

  it('makes a single send each think however many planets it holds', () => {
    const game = createGame(
      level(
        [
          you,
          foePlanet(0.9, 30, 0.1),
          foePlanet(0.9, 30, 0.3),
          foePlanet(0.9, 30, 0.7),
          foePlanet(0.9, 30, 0.9),
        ],
        oneMove,
      ),
      1,
    )

    game.step(4.1)
    expect(foeFleets(game)).toHaveLength(1)

    game.step(4)
    expect(foeFleets(game)).toHaveLength(2)
  })

  it('attacks from its planet with the most ships', () => {
    const planets = board(['foe', 0, 20], ['neutral', 100, 4], ['foe', 300, 36], ['foe', 600, 30])
    expect(foeSends(planets, [], 2, oneMove)).toEqual([{ from: 2, to: 1, slices: 1 }])
  })

  it('breaks a tie between its biggest planets by the lowest id', () => {
    const planets = board(['neutral', 100, 4], ['foe', 600, 30], ['foe', 0, 30])
    expect(foeSends(planets, [], 2, oneMove)).toEqual([{ from: 1, to: 0, slices: 1 }])
  })

  it('passes over a bigger planet that has no send and moves from the next', () => {
    const takeable: FoeSettings = { ...oneMove, targeting: 'takeable', justEnough: true }
    const planets = board(['foe', 0, 24], ['you', 1000, 19], ['foe', 900, 22])
    expect(foeSends(planets, [], 2, takeable)).toEqual([{ from: 2, to: 1, slices: 2 }])
  })

  it('spends its move on a reinforcement when a planet is threatened', () => {
    const planets = board(
      ['you', 500, 20],
      ['foe', 0, 10],
      ['foe', 100, 40],
      ['foe', 200, 30],
      ['neutral', 300, 5],
    )
    const sends = foeSends(planets, [incoming(1, 15)], 2, { ...oneMove, reinforce: true })
    expect(sends).toEqual([{ from: 2, to: 1, slices: 1 }])
  })
})

describe('a homebody foe', () => {
  const homebody: FoeSettings = { ...eager, moves: 'one', reach: 250 }

  it('ignores planets further than its reach from the sending planet', () => {
    const planets = board(
      ['foe', 0, 40],
      ['neutral', 200, 30],
      ['neutral', 300, 4],
      ['you', 260, 2],
    )
    expect(foeSends(planets, [], 2, { ...homebody, targeting: 'weakest' })).toEqual([
      { from: 0, to: 1, slices: 1 },
    ])
  })

  it('sends nothing from a planet with nothing in reach', () => {
    const planets = board(['foe', 0, 40], ['neutral', 251, 4])
    expect(foeSends(planets, [], 2, homebody)).toEqual([])
  })
})

describe('a hoarder foe', () => {
  const hoarder: FoeSettings = { ...eager, moves: 'one', fewestShips: 1, fullness: 0.9 }

  it('holds a planet until it is nearly full, then sends from it', () => {
    expect(foeSends(board(['foe', 0, 21], ['neutral', 100, 4]), [], 2, hoarder)).toEqual([])
    expect(foeSends(board(['foe', 0, 22], ['neutral', 100, 4]), [], 2, hoarder)).toEqual([
      { from: 0, to: 1, slices: 1 },
    ])
  })

  it('judges full against each planet’s own capacity', () => {
    const [big, small, neutral] = board(['foe', 0, 40], ['foe', 50, 22], ['neutral', 100, 4])
    const planets = [{ ...big!, capacity: 60 }, small!, neutral!]
    expect(foeSends(planets, [], 2, hoarder)).toEqual([{ from: 1, to: 2, slices: 1 }])
  })
})

describe('foe strength presets', () => {
  it('run gentle through toughest, each quicker than the last', () => {
    expect(foeStrengths).toEqual(['gentle', 'steady', 'sharp', 'toughest'])
    const intervals = foeStrengths.map((s) => foePresets[s].thinkInterval)
    expect([...intervals].sort((a, b) => b - a)).toEqual(intervals)
  })

  it('gentle is the early foe and toughest reinforces, sends just enough and targets the takeable', () => {
    expect(foePresets.gentle).toMatchObject({
      reinforce: false,
      justEnough: false,
      targeting: 'nearest',
    })
    expect(foePresets.toughest).toMatchObject({
      reinforce: true,
      justEnough: true,
      targeting: 'takeable',
    })
  })

  it('send from every planet, reach anywhere and never wait to fill, as the sandbox always has', () => {
    for (const strength of foeStrengths) {
      expect(foePresets[strength]).toMatchObject({
        moves: 'every-planet',
        reach: null,
        fullness: 0,
      })
    }
  })

  it('keeps a slice at home from sharp on, and not before', () => {
    const keeps = foeStrengths.filter((s) => foePresets[s].keepsASlice)
    expect(keeps).toEqual(['sharp', 'toughest'])
  })
})
