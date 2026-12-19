import { describe, expect, it } from 'vitest'

import { createGame, type Level } from '../game/game.ts'
import { PickController } from '../game/pickController.ts'
import { deepSpace } from '../themes/deepSpace.ts'
import type { PlanetLook, Theme } from '../themes/theme.ts'
import { drawBoard, fullPulse } from './drawBoard.ts'
import { fitBoard } from './layout.ts'

const SIZE = { width: 1180, height: 820 }

function looksDrawn(level: Level, motion = { seconds: 0, reducedMotion: false }) {
  const looks: PlanetLook[] = []
  const theme: Theme = {
    ...deepSpace,
    drawBackground: () => {},
    drawPlanet: (_ctx, planet) => looks.push(planet),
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
    motion,
  )
  return looks
}

const countsDrawn = (level: Level) => looksDrawn(level).map((look) => look.ships)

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

  it('marks a planet of yours at its capacity as full, and not a foe one, a neutral or one a ship below', () => {
    const looks = looksDrawn({
      cut: 2,
      readout: 'ships',
      planets: [
        { x: 0.1, y: 0.5, radius: 20, owner: 'you', ships: 30 },
        { x: 0.3, y: 0.5, radius: 25, owner: 'you', ships: 37 },
        { x: 0.5, y: 0.5, radius: 25, owner: 'you', ships: 36 },
        { x: 0.7, y: 0.5, radius: 20, owner: 'foe', ships: 30 },
        { x: 0.9, y: 0.5, radius: 20, owner: 'neutral', ships: 30 },
      ],
    })
    expect(looks.map((look) => look.full !== undefined)).toEqual([true, true, false, false, false])
  })

  it('hands a full planet the pulse at that moment, and whether motion is reduced', () => {
    const level: Level = {
      cut: 2,
      readout: 'ships',
      planets: [{ x: 0.5, y: 0.5, radius: 20, owner: 'you', ships: 30 }],
    }
    expect(looksDrawn(level, { seconds: 0.6, reducedMotion: true })[0]?.full).toEqual({
      pulse: 1,
      reducedMotion: true,
    })
  })

  it('pulses a full planet calmly, one rise and fall every 1.2 seconds', () => {
    expect(fullPulse(0)).toBeCloseTo(0)
    expect(fullPulse(0.3)).toBeCloseTo(0.5)
    expect(fullPulse(0.6)).toBeCloseTo(1)
    expect(fullPulse(0.9)).toBeCloseTo(0.5)
    expect(fullPulse(1.2)).toBeCloseTo(0)
    expect(fullPulse(7.8)).toBeCloseTo(1)
  })

  it('marks the selected planet as full too', () => {
    const marks: boolean[] = []
    const theme: Theme = {
      ...deepSpace,
      drawBackground: () => {},
      drawPlanet: () => {},
      drawSelectedPlanet: (_ctx, planet) => marks.push(planet.full !== undefined),
    }
    const game = createGame(
      {
        cut: 2,
        readout: 'ships',
        planets: [
          { x: 0.3, y: 0.5, radius: 20, owner: 'you', ships: 30 },
          { x: 0.7, y: 0.5, radius: 20, owner: 'neutral', ships: 3 },
        ],
      },
      1,
    )
    const picker = new PickController(game)
    picker.tap({ kind: 'planet', planet: 0 })
    drawBoard(
      {} as CanvasRenderingContext2D,
      theme,
      fitBoard(SIZE.width, SIZE.height),
      SIZE,
      game,
      picker,
      null,
      {
        seconds: 0,
        reducedMotion: false,
      },
    )
    expect(marks).toEqual([true])
  })
})
