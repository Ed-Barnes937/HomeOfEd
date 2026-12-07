import { describe, expect, it } from 'vitest'

import { createGame } from './game.ts'
import type { Game, PlanetId } from './game.ts'
import { level1, level2 } from './levels.ts'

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

  it('is lost by a player who never sends anything', () => {
    const game = createGame(level2, 1)

    game.step(600)

    expect(game.outcome).toBe('lost')
  })
})
