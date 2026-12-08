import { describe, expect, it } from 'vitest'

import { fitBoard } from '../board/layout.ts'
import { createGame } from '../game/game.ts'
import { handPath, handPose } from './handPath.ts'

const view = fitBoard(1000, 600)

const game = createGame(
  {
    cut: 4,
    readout: 'ships',
    planets: [
      { x: 0.1, y: 0.5, radius: 40, owner: 'you', ships: 10 },
      { x: 0.2, y: 0.2, radius: 30, owner: 'you', ships: 20 },
      { x: 0.7, y: 0.5, radius: 30, owner: 'foe', ships: 20 },
      { x: 0.4, y: 0.6, radius: 30, owner: 'neutral', ships: 20 },
    ],
  },
  1,
)

describe('where the hand points', () => {
  it('select goes to the strongest planet of yours', () => {
    const path = handPath('select', 'toggle', game, null, view)

    expect(path.to).toEqual({ x: 200, y: 120 })
  })

  it('pick in toggle mode goes inside the first slice of the selected planet', () => {
    const path = handPath('pick', 'toggle', game, 0, view)

    expect(path.to.x).toBeGreaterThan(100)
    expect(path.to.x).toBeLessThan(140)
    expect(path.to.y).toBeLessThan(300)
    expect(path.to.y).toBeGreaterThan(260)
  })

  it('pick in count-up mode goes to the middle of the selected planet', () => {
    const path = handPath('pick', 'count-up', game, 0, view)

    expect(path.to).toEqual({ x: 100, y: 300 })
  })

  it('send goes from the selected planet to the nearest planet not yours', () => {
    const path = handPath('send', 'toggle', game, 0, view)

    expect(path.from).toEqual({ x: 100, y: 300 })
    expect(path.to).toEqual({ x: 400, y: 360 })
  })

  it('follows the turned map', () => {
    const turned = fitBoard(390, 844)
    const path = handPath('pick', 'count-up', game, 0, turned)

    expect(path.to.x).toBeGreaterThan(turned.left)
    expect(path.to.y).toBeGreaterThan(turned.top + 400 * turned.scale)
  })
})

describe('how the hand moves', () => {
  const path = { from: { x: 100, y: 300 }, to: { x: 400, y: 360 } }

  it('is a still hand on the target when motion is reduced', () => {
    const at = (seconds: number) => handPose(path, seconds, true)

    expect(at(0)).toEqual(at(0.9))
    expect(at(0)).toMatchObject({ x: 400, y: 360 })
  })

  it('glides in, presses on the target, and loops', () => {
    const poses = Array.from({ length: 200 }, (_, i) => handPose(path, i * 0.01, false))
    const pressed = poses.filter((pose) => pose.press > 0.9)

    expect(pressed.length).toBeGreaterThan(0)
    for (const pose of pressed) expect(pose).toMatchObject({ x: 400, y: 360 })
    expect(new Set(poses.map((pose) => pose.x)).size).toBeGreaterThan(20)
    expect(handPose(path, 0.25, false)).toEqual(handPose(path, 0.25 + 100, false))
  })
})
