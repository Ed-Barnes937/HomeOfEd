import { describe, expect, it } from 'vitest'

import { createGame } from './game.ts'
import type { Cut, Level, LevelPlanet } from './game.ts'

function level(planets: LevelPlanet[], cut: Cut = 2): Level {
  return { cut, readout: 'ships', planets }
}

const unclaimedNeutral: LevelPlanet = { x: 0.5, y: 0.1, radius: 16, owner: 'neutral', ships: 99 }

function shipsOn(game: ReturnType<typeof createGame>, id: number): number {
  return game.planet(id).ships
}

describe('growth and capacity', () => {
  it('grows owned planets in proportion to their radius', () => {
    const game = createGame(
      level([
        { x: 0.1, y: 0.5, radius: 16, owner: 'you', ships: 0 },
        { x: 0.9, y: 0.5, radius: 32, owner: 'you', ships: 0 },
        unclaimedNeutral,
      ]),
      1,
    )

    game.step(2)

    expect(shipsOn(game, 0)).toBe(2)
    expect(shipsOn(game, 1)).toBe(4)
  })

  it('stops growing at a capacity that also follows the radius', () => {
    const game = createGame(
      level([
        { x: 0.1, y: 0.5, radius: 16, owner: 'you', ships: 20 },
        { x: 0.9, y: 0.5, radius: 32, owner: 'you', ships: 40 },
        unclaimedNeutral,
      ]),
      1,
    )

    game.step(60)

    expect(game.planet(0)).toMatchObject({ ships: 24, capacity: 24 })
    expect(game.planet(1)).toMatchObject({ ships: 48, capacity: 48 })
  })

  it('never grows a neutral', () => {
    const game = createGame(level([{ x: 0.5, y: 0.5, radius: 32, owner: 'neutral', ships: 5 }]), 1)

    game.step(30)

    expect(shipsOn(game, 0)).toBe(5)
  })
})

describe('shown ships and sends', () => {
  function homeAndTarget(ships: number, cut: Cut = 2) {
    return createGame(
      level(
        [
          { x: 0.1, y: 0.5, radius: 16, owner: 'you', ships },
          { x: 0.9, y: 0.5, radius: 16, owner: 'neutral', ships: 50 },
        ],
        cut,
      ),
      1,
    )
  }

  it('shows the ship count rounded down', () => {
    const game = homeAndTarget(0)

    game.step(2.5)

    expect(shipsOn(game, 0)).toBe(2)
  })

  it('sends a pick of k/n as k/n of the shown ships, rounded', () => {
    const game = homeAndTarget(5)
    game.step(0.5)

    expect(game.pickValue(0, 1)).toBe(3)
    expect(game.send(0, 1, 1)).toBe('sent')

    expect(shipsOn(game, 0)).toBe(2)
    expect(game.fleets).toEqual([
      expect.objectContaining({ from: 0, to: 1, owner: 'you', ships: 3 }),
    ])
  })

  it('sends every shown ship for the whole pie and leaves the planet yours at 0', () => {
    const game = homeAndTarget(5)
    game.step(0.5)

    expect(game.send(0, 1, 2)).toBe('sent')

    expect(game.planet(0)).toMatchObject({ owner: 'you', ships: 0 })
    expect(game.fleets).toEqual([expect.objectContaining({ ships: 5 })])
  })

  it('refuses a send worth 0 ships', () => {
    const game = homeAndTarget(1, 4)

    expect(game.pickValue(0, 1)).toBe(0)
    expect(game.send(0, 1, 1)).toBe('refused')

    expect(shipsOn(game, 0)).toBe(1)
    expect(game.fleets).toEqual([])
  })
})

describe('fleets and combat', () => {
  function homeAndNeutral(homeShips: number, garrison: number) {
    return createGame(
      level([
        { x: 0.1, y: 0.5, radius: 16, owner: 'you', ships: homeShips },
        { x: 0.9, y: 0.5, radius: 16, owner: 'neutral', ships: garrison },
      ]),
      1,
    )
  }

  it('flies a fleet straight at a constant speed and lands it after the whole distance', () => {
    const game = homeAndNeutral(20, 50)
    game.send(0, 1, 1)

    game.step(3)
    const [fleet] = game.fleets
    expect(fleet?.progress).toBeCloseTo(0.48)
    expect(fleet?.x).toBeCloseTo(484)
    expect(fleet?.y).toBeCloseTo(300)

    game.step(3.2)
    expect(game.fleets).toHaveLength(1)
    game.step(0.1)
    expect(game.fleets).toEqual([])
    expect(shipsOn(game, 1)).toBe(40)
  })

  it.each([
    { homeShips: 20, sent: 10, owner: 'you', ships: 4 },
    { homeShips: 14, sent: 7, owner: 'you', ships: 1 },
    { homeShips: 12, sent: 6, owner: 'neutral', ships: 0 },
  ])(
    'knocks out a garrison of 6 one for one: $sent arriving leaves it $owner with $ships',
    ({ homeShips, sent, owner, ships }) => {
      const game = homeAndNeutral(homeShips, 6)
      expect(game.pickValue(0, 1)).toBe(sent)
      game.send(0, 1, 1)

      game.step(6.3)

      expect(game.planet(1)).toMatchObject({ owner, ships })
    },
  )

  describe('whole ships at the moment of attack', () => {
    function attackFoeShowing5(homeShips: number, mine: 'foe' | 'you' = 'foe') {
      const game = createGame(
        level([
          { x: 0.1, y: 0.5, radius: 16, owner: 'you', ships: homeShips },
          { x: 0.9, y: 0.5, radius: 8, owner: mine, ships: 2.375 },
          unclaimedNeutral,
        ]),
        1,
      )
      game.send(0, 1, 1)
      return game
    }

    it('captures a planet showing 5 (really 5.5) with 2 left when 7 arrive, and 3 more make 8', () => {
      const game = attackFoeShowing5(14)
      game.step(6.3)
      expect(game.planet(1)).toMatchObject({ owner: 'you', ships: 2 })

      const reinforced = attackFoeShowing5(6, 'you')
      reinforced.step(6.3)
      expect(reinforced.planet(1)).toMatchObject({ owner: 'you', ships: 8 })
    })

    it.each([
      { homeShips: 10, sent: 5, owner: 'foe', ships: 0 },
      { homeShips: 12, sent: 6, owner: 'you', ships: 1 },
      { homeShips: 8, sent: 4, owner: 'foe', ships: 1 },
    ])(
      'keeps the winner matching the shown 5: $sent arriving leaves $owner with $ships',
      ({ homeShips, sent, owner, ships }) => {
        const game = attackFoeShowing5(homeShips)
        expect(game.fleets).toEqual([expect.objectContaining({ ships: sent })])

        game.step(6.3)

        expect(game.planet(1)).toMatchObject({ owner, ships })
      },
    )
  })

  it('lets fleets pass each other without fighting', () => {
    const game = createGame(
      level([
        { x: 0.1, y: 0.5, radius: 16, owner: 'you', ships: 10 },
        { x: 0.9, y: 0.5, radius: 16, owner: 'you', ships: 10 },
        unclaimedNeutral,
      ]),
      1,
    )
    game.send(0, 1, 1)
    game.send(1, 0, 1)

    game.step(6.3)

    expect(game.fleets).toEqual([])
    expect(shipsOn(game, 0)).toBe(16)
    expect(shipsOn(game, 1)).toBe(16)
  })

  it('keeps arrivals above capacity and pauses growth while above it', () => {
    const game = createGame(
      level([
        { x: 0.1, y: 0.5, radius: 16, owner: 'you', ships: 24 },
        { x: 0.9, y: 0.5, radius: 16, owner: 'you', ships: 20 },
        unclaimedNeutral,
      ]),
      1,
    )
    game.send(1, 0, 2)

    game.step(6.3)
    expect(shipsOn(game, 0)).toBe(44)

    game.step(30)
    expect(shipsOn(game, 0)).toBe(44)
  })
})

describe('events', () => {
  const duel: LevelPlanet[] = [
    { x: 0.2, y: 0.5, radius: 40, owner: 'you', ships: 30 },
    { x: 0.8, y: 0.5, radius: 24, owner: 'neutral', ships: 4 },
  ]

  it('reports a launch when a fleet is sent, then an arrival and a capture when it takes a planet', () => {
    const game = createGame(level(duel), 1)
    game.send(0, 1, 1)
    expect(game.takeEvents()).toEqual([{ kind: 'launch', owner: 'you' }])

    game.step(8)
    expect(game.takeEvents()).toEqual([
      { kind: 'arrival', owner: 'you' },
      { kind: 'capture', owner: 'you' },
    ])
  })

  it('reports an arrival without a capture when the fleet falls short', () => {
    const game = createGame(level([duel[0]!, { ...duel[1]!, ships: 90 }]), 1)
    game.send(0, 1, 1)
    game.takeEvents()
    game.step(8)
    expect(game.takeEvents()).toEqual([{ kind: 'arrival', owner: 'you' }])
  })

  it('hands each event over once', () => {
    const game = createGame(level(duel), 1)
    game.send(0, 1, 1)
    game.takeEvents()
    expect(game.takeEvents()).toEqual([])
  })
})
