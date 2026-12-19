import { describe, expect, it } from 'vitest'

import { foePresets } from './foePresets.ts'
import { createGame, FLEET_SPEED, GROWTH_PER_RADIUS, MAP_HEIGHT, MAP_WIDTH } from './game.ts'
import type { Game, Level, Outcome, Planet, PlanetId } from './game.ts'
import type { FoeSettings } from './foe.ts'
import { level1, level2, levels, toughFoes } from './levels.ts'

function everyPlanetIsYours(game: Game): boolean {
  return game.planets.every((p) => p.owner === 'you')
}

function sendHalvesAtTheNextNeutral(game: Game): void {
  const target = game.planets.find(
    (p) => p.owner !== 'you' && !game.fleets.some((f) => f.to === p.id),
  )
  if (!target) return
  const source = game.planets.find(
    (p) => p.owner === 'you' && game.pickValue(p.id, 1) > target.ships,
  )
  if (source) game.send(source.id, target.id, 1)
}

describe('level 1', () => {
  it('uses halves and the ships readout, with one planet of yours, three neutrals and no foe', () => {
    expect(level1.cut).toBe(2)
    expect(level1.readout).toBe('ships')
    const owners = level1.planets.map((p) => p.owner).sort()
    expect(owners).toEqual(['neutral', 'neutral', 'neutral', 'you'])
  })

  it('is won when every planet is yours, and not before', () => {
    const game = createGame(level1, 1)
    let seconds = 0

    while (game.outcome === 'playing' && seconds < 120) {
      expect(everyPlanetIsYours(game)).toBe(false)
      sendHalvesAtTheNextNeutral(game)
      game.step(0.25)
      seconds += 0.25
    }

    expect(game.outcome).toBe('won')
    expect(everyPlanetIsYours(game)).toBe(true)
  })

  it('is still playing with the last neutral left and a fleet on its way to it', () => {
    const game = createGame(
      {
        ...level1,
        planets: [
          { x: 0.1, y: 0.5, radius: 32, owner: 'you', ships: 40 },
          { x: 0.9, y: 0.5, radius: 16, owner: 'neutral', ships: 5 },
        ],
      },
      1,
    )
    const home: PlanetId = 0
    game.send(home, 1, 1)

    game.step(1)
    expect(game.outcome).toBe('playing')

    game.step(6)
    expect(game.outcome).toBe('won')
  })

  it('stands still once won', () => {
    const game = createGame(
      {
        ...level1,
        planets: [{ x: 0.5, y: 0.5, radius: 32, owner: 'you', ships: 10 }],
      },
      1,
    )

    game.step(5)

    expect(game.outcome).toBe('won')
    expect(game.planet(0).ships).toBe(10)
  })
})

function sendHalvesAtTheNearestEnemy(game: Game): void {
  for (const source of game.planets.filter((p) => p.owner === 'you')) {
    const ships = game.pickValue(source.id, 1)
    const targets = game.planets
      .filter((p) => p.owner !== 'you' && p.ships < ships)
      .sort(
        (a, b) =>
          Math.hypot(a.x - source.x, a.y - source.y) - Math.hypot(b.x - source.x, b.y - source.y),
      )
    if (targets[0]) game.send(source.id, targets[0].id, 1)
  }
}

describe('level 2', () => {
  it('uses halves and the ships readout with one planet each for you and a foe, and neutrals between', () => {
    expect(level2.cut).toBe(2)
    expect(level2.readout).toBe('ships')
    const owners = level2.planets.map((p) => p.owner)
    expect(owners.filter((o) => o === 'you')).toHaveLength(1)
    expect(owners.filter((o) => o === 'foe')).toHaveLength(1)
    expect(owners.filter((o) => o === 'neutral').length).toBeGreaterThanOrEqual(2)
  })

  it('has a slow foe that thinks no faster than every 8 seconds', () => {
    expect(level2.foe).toMatchObject({ targeting: 'nearest' })
    expect(level2.foe?.thinkInterval).toBeGreaterThanOrEqual(8)
  })

  it('can be won by a player who keeps sending halves at the nearest planet they can beat', () => {
    const game = createGame(level2, 1)
    let seconds = 0

    while (game.outcome === 'playing' && seconds < 300) {
      sendHalvesAtTheNearestEnemy(game)
      game.step(0.5)
      seconds += 0.5
    }

    expect(game.outcome).toBe('won')
  })
})

const ladder = [
  { cut: 2, readout: 'ships' },
  { cut: 2, readout: 'ships' },
  { cut: 4, readout: 'ships' },
  { cut: 4, readout: 'fraction' },
  { cut: 3, readout: 'fraction' },
  { cut: 8, readout: 'fraction' },
  { cut: 8, readout: 'percent' },
  { cut: 8, readout: 'percent' },
  { cut: 8, readout: 'percent' },
]

const levelNumbers = levels.map((_, i) => i + 1)
const foeLevels = levelNumbers.slice(1)
const levelAt = (n: number): Level => levels[n - 1]!

describe('the ladder', () => {
  it('has nine levels with the cut and readout of the spec ladder', () => {
    expect(levels.map(({ cut, readout }) => ({ cut, readout }))).toEqual(ladder)
  })

  it.each(levelNumbers)(
    'level %i keeps every planet inside the map and clear of the others',
    (n) => {
      const planets = createGame(levelAt(n), 1).planets
      for (const p of planets) {
        expect(p.x - p.radius).toBeGreaterThanOrEqual(0)
        expect(p.x + p.radius).toBeLessThanOrEqual(MAP_WIDTH)
        expect(p.y - p.radius).toBeGreaterThanOrEqual(0)
        expect(p.y + p.radius).toBeLessThanOrEqual(MAP_HEIGHT)
        for (const q of planets.filter((q) => q.id > p.id)) {
          expect(distance(p, q)).toBeGreaterThan(p.radius + q.radius)
        }
      }
    },
  )

  it.each(levelNumbers)(
    'level %i gives you one home planet, and the foe one if it has a foe',
    (n) => {
      const owners = levelAt(n).planets.map((p) => p.owner)
      expect(owners.filter((o) => o === 'you')).toHaveLength(1)
      expect(owners.filter((o) => o === 'foe')).toHaveLength(levelAt(n).foe ? 1 : 0)
    },
  )

  it('brings in the foe at level 2 and never lets it think slower than the level before', () => {
    expect(level1.foe).toBeUndefined()
    const intervals = foeLevels.map((n) => levelAt(n).foe!.thinkInterval)
    expect([...intervals].sort((a, b) => b - a)).toEqual(intervals)
    expect(intervals[0]).toBeGreaterThan(intervals.at(-1)!)
  })

  it.each([2, 3, 4, 5, 6])(
    'level %i leaves time for three taps before the foe first sends',
    (n) => {
      for (const seed of [1, 2, 3, 4, 5]) {
        const game = createGame(levelAt(n), seed)
        game.step(5)
        expect(game.fleets).toEqual([])
      }
    },
  )

  it('has level 3 put two neutrals a short hop from home that a half each can take, and a three-quarter pick both', () => {
    const game = createGame(levelAt(3), 1)
    const home = game.planets.find((p) => p.owner === 'you')!
    const inReach = game.planets.filter(
      (p) =>
        p.owner === 'neutral' &&
        distance(home, p) < 3 * FLEET_SPEED &&
        game.pickValue(home.id, 2) > p.ships,
    )
    expect(inReach).toHaveLength(2)
    expect(game.pickValue(home.id, 3)).toBeGreaterThan(inReach[0]!.ships + inReach[1]!.ships)
  })

  it('brings in a foe that reinforces and sends just enough at level 8', () => {
    expect(levelAt(8).foe).toMatchObject({ reinforce: true, justEnough: true })
    expect(levelAt(7).foe).toMatchObject({ reinforce: false, justEnough: false })
  })

  it('ends on the biggest map against the toughest foe, one move at a time', () => {
    expect(levelAt(9).foe).toEqual({ ...foePresets.toughest, moves: 'one' })
    const others = levels.slice(0, 8).map((l) => l.planets.length)
    expect(levelAt(9).planets.length).toBeGreaterThan(Math.max(...others))
  })
})

const everyPlanetSends = { moves: 'every-planet', reach: null, fullness: 0 } as const
const todaysSteadyFoe: FoeSettings = {
  thinkInterval: 7,
  jitter: 0.25,
  fewestShips: 10,
  share: 0.5,
  targeting: 'weakest',
  reinforce: false,
  justEnough: false,
  keepsASlice: false,
  ...everyPlanetSends,
}
const todaysSharpFoe: FoeSettings = {
  thinkInterval: 5,
  jitter: 0.2,
  fewestShips: 8,
  share: 0.5,
  targeting: 'takeable',
  reinforce: false,
  justEnough: false,
  keepsASlice: true,
  ...everyPlanetSends,
}

describe("today's foes, kept for the tough levels", () => {
  it('are the foes levels 2 to 9 played before the one-move foe, and level 1 has none', () => {
    expect(toughFoes).toEqual([
      undefined,
      {
        thinkInterval: 10,
        jitter: 0.3,
        fewestShips: 12,
        share: 0.5,
        targeting: 'nearest',
        reinforce: false,
        justEnough: false,
        keepsASlice: false,
        ...everyPlanetSends,
      },
      todaysSteadyFoe,
      todaysSteadyFoe,
      todaysSteadyFoe,
      todaysSteadyFoe,
      todaysSharpFoe,
      {
        ...todaysSharpFoe,
        thinkInterval: 4,
        jitter: 0.1,
        targeting: 'weakest',
        reinforce: true,
        justEnough: true,
      },
      {
        thinkInterval: 4,
        jitter: 0.1,
        fewestShips: 10,
        share: 0.5,
        targeting: 'takeable',
        reinforce: true,
        justEnough: true,
        keepsASlice: true,
        ...everyPlanetSends,
      },
    ])
  })

  it('are copies, so no level shares a foe with the sandbox', () => {
    expect(toughFoes[1]).not.toBe(foePresets.gentle)
  })
})

describe('the one-move ladder', () => {
  const homebody = { targeting: 'nearest', reach: 350, fullness: 0 } as const
  const greedy = { targeting: 'biggest', share: 0.75, reach: null, fullness: 0 } as const
  const hoarder = { share: 0.75, reach: null, fullness: 0.9 } as const

  it.each([
    [2, { ...homebody, thinkInterval: 9 }],
    [3, { ...homebody, targeting: 'weakest', thinkInterval: 7 }],
    [4, { ...greedy, reinforce: false, thinkInterval: 7 }],
    [5, { ...greedy, reinforce: false, thinkInterval: 6 }],
    [6, { ...hoarder, thinkInterval: 6 }],
    [7, { ...hoarder, thinkInterval: 5 }],
    [8, { ...greedy, reinforce: true, thinkInterval: 5 }],
    [9, { targeting: 'takeable', justEnough: true, reinforce: true, thinkInterval: 4 }],
  ] as const)('level %i has a one-move foe with its habit and cycle', (n, habit) => {
    expect(levelAt(n).foe).toMatchObject({ moves: 'one', ...habit })
  })
})

const distance = (a: Planet, b: Planet) => Math.hypot(a.x - b.x, a.y - b.y)

type Player = (game: Game) => boolean

const CHILD_PACE_SECONDS = 2
const SLOWER_CHILD_PACE_SECONDS = 3
const SEEDS = [1, 2, 3, 4, 5]

function playAtChildPace(
  level: Level,
  seed: number,
  player: Player,
  pace: number = CHILD_PACE_SECONDS,
): { outcome: Outcome; seconds: number } {
  const game = createGame(level, seed)
  let seconds = 0
  let ready = 0
  while (game.outcome === 'playing' && seconds < 600) {
    if (seconds >= ready && player(game)) ready = seconds + pace
    game.step(0.25)
    seconds += 0.25
  }
  return { outcome: game.outcome, seconds }
}

function shipsOnArrival(from: Planet, to: Planet): number {
  if (to.owner !== 'foe') return to.ships
  const grown = to.ships + to.radius * GROWTH_PER_RADIUS * (distance(from, to) / FLEET_SPEED)
  return Math.min(to.capacity, grown)
}

function shipsOnTheWay(game: Game, to: Planet, owner: 'you' | 'foe'): number {
  return game.fleets
    .filter((f) => f.owner === owner && f.to === to.id)
    .reduce((sum, f) => sum + f.ships, 0)
}

function smallestPick(
  game: Game,
  from: Planet,
  ships: number,
  most: number = game.cut,
): number | undefined {
  for (let k = 1; k <= most; k++) if (game.pickValue(from.id, k) >= ships) return k
  return undefined
}

const yours = (game: Game) => game.planets.filter((p) => p.owner === 'you')

function defend(game: Game): boolean {
  for (const threatened of yours(game)) {
    const incoming = shipsOnTheWay(game, threatened, 'foe')
    const short = incoming - threatened.ships - shipsOnTheWay(game, threatened, 'you') + 1
    if (incoming === 0 || short <= 0) continue
    const helpers = yours(game)
      .filter((p) => p.id !== threatened.id)
      .sort((a, b) => distance(a, threatened) - distance(b, threatened))
    for (const from of helpers) {
      const k = smallestPick(game, from, short)
      if (k !== undefined) return game.send(from.id, threatened.id, k) === 'sent'
    }
  }
  return false
}

function takeTheNearest(game: Game): boolean {
  const sends: { from: Planet; to: Planet; slices: number; reach: number }[] = []
  const gang = yours(game).reduce((sum, p) => sum + game.pickValue(p.id, game.cut - 1), 0)
  for (const from of yours(game)) {
    for (const to of game.planets.filter((p) => p.owner !== 'you')) {
      const needed = shipsOnArrival(from, to) + 1 - shipsOnTheWay(game, to, 'you')
      if (needed <= 0) continue
      const slices = smallestPick(game, from, needed, game.cut - 1)
      if (slices !== undefined) sends.push({ from, to, slices, reach: distance(from, to) })
      else if (to.owner === 'foe' && gang >= needed && game.pickValue(from.id, game.cut - 1) > 0)
        sends.push({ from, to, slices: game.cut - 1, reach: MAP_WIDTH + distance(from, to) })
    }
  }
  const send = sends.sort((a, b) => a.reach - b.reach)[0]
  return send ? game.send(send.from.id, send.to.id, send.slices) === 'sent' : false
}

const finePicker: Player = (game) => defend(game) || takeTheNearest(game)

const blindWholePies: Player = (game) => {
  for (const from of yours(game).sort((a, b) => b.ships - a.ships)) {
    const to = game.planets
      .filter((p) => p.owner !== 'you')
      .sort((a, b) => distance(from, a) - distance(from, b))[0]
    if (to && game.send(from.id, to.id, game.cut) === 'sent') return true
  }
  return false
}

const toughLevelAt = (n: number): Level => ({ ...levelAt(n), foe: toughFoes[n - 1] })

describe.each(foeLevels)("level %i against today's foe", (n) => {
  it('is won at a child pace by a player who defends, then sends the smallest pick that takes the nearest planet and never empties one', () => {
    for (const seed of SEEDS) {
      expect(playAtChildPace(toughLevelAt(n), seed, finePicker).outcome).toBe('won')
    }
  })

  it('is won by the same player at a slower child pace', () => {
    for (const seed of SEEDS) {
      expect(
        playAtChildPace(toughLevelAt(n), seed, finePicker, SLOWER_CHILD_PACE_SECONDS).outcome,
      ).toBe('won')
    }
  })

  it('is not won at a child pace by a player who sends whole pies at the nearest planet', () => {
    for (const seed of SEEDS) {
      expect(playAtChildPace(toughLevelAt(n), seed, blindWholePies).outcome).not.toBe('won')
    }
  })
})

it("makes levels 8 and 9 longer fights for the fine picker than levels 6 and 7 against today's foes", () => {
  const meanSecondsToWin = (n: number) =>
    SEEDS.reduce(
      (sum, seed) => sum + playAtChildPace(toughLevelAt(n), seed, finePicker).seconds,
      0,
    ) / SEEDS.length
  const [six, seven, eight, nine] = [6, 7, 8, 9].map(meanSecondsToWin)
  expect(Math.min(eight!, nine!)).toBeGreaterThan(Math.max(six!, seven!))
})
