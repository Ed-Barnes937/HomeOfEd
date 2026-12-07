import { describe, expect, it } from 'vitest'

import { createGame, type Level } from '../game/game.ts'
import { PickController } from '../game/pickController.ts'
import { deepSpace } from '../themes/deepSpace.ts'
import type { PlanetLook, Theme } from '../themes/theme.ts'
import { drawBoard } from './drawBoard.ts'
import { fitBoard } from './layout.ts'

const SIZE = { width: 1180, height: 820 }

function countsDrawn(level: Level) {
  const counts: PlanetLook['ships'][] = []
  const theme: Theme = {
    ...deepSpace,
    drawBackground: () => {},
    drawPlanet: (_ctx, planet) => counts.push(planet.ships),
  }
  const game = createGame(level, 1)
  const ctx = {} as CanvasRenderingContext2D
  drawBoard(
    ctx,
    theme,
    fitBoard(SIZE.width, SIZE.height),
    SIZE,
    game,
    new PickController(game),
    null,
  )
  return counts
}

describe('drawBoard', () => {
  it('draws each planet with its ship count while the game is on', () => {
    const counts = countsDrawn({
      cut: 2,
      readout: 'ships',
      planets: [
        { x: 0.3, y: 0.5, radius: 30, owner: 'you', ships: 20 },
        { x: 0.7, y: 0.5, radius: 30, owner: 'neutral', ships: 3 },
      ],
    })
    expect(counts).toEqual([20, 3])
  })

  it('draws the planets without their counts once the game is over', () => {
    const counts = countsDrawn({
      cut: 2,
      readout: 'ships',
      planets: [
        { x: 0.3, y: 0.5, radius: 30, owner: 'you', ships: 20 },
        { x: 0.7, y: 0.5, radius: 30, owner: 'you', ships: 3 },
      ],
    })
    expect(counts).toEqual([null, null])
  })
})
