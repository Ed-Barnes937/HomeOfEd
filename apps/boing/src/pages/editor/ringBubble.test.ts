import { describe, expect, it } from 'vitest'

import { bubbleSpot, type ScreenBox } from './ringBubble.ts'

const ARENA = { width: 600, height: 360 }
const SIZE = { width: 80, height: 24 }
const GAP = 4

function buttonAt(x: number, y: number, size = 40): ScreenBox {
  return { left: x - size / 2, top: y - size / 2, right: x + size / 2, bottom: y + size / 2 }
}

function boxOf(spot: { left: number; top: number }): ScreenBox {
  return {
    left: spot.left,
    top: spot.top,
    right: spot.left + SIZE.width,
    bottom: spot.top + SIZE.height,
  }
}

describe('bubbleSpot', () => {
  it('sits just above the button in use when that is clear', () => {
    const button = buttonAt(300, 200)

    expect(
      bubbleSpot({ arena: ARENA, button, buttons: [button], avoid: [], size: SIZE, gap: GAP }),
    ).toEqual({
      left: 260,
      top: 152,
    })
  })

  it('covers the other furniture rather than a ring button when nothing else is clear', () => {
    const button = buttonAt(300, 20)
    const wall = [
      buttonAt(240, 20),
      buttonAt(360, 20),
      buttonAt(300, 80),
      buttonAt(240, 80),
      buttonAt(360, 80),
    ]
    const link: ScreenBox = { left: 0, top: 0, right: ARENA.width, bottom: ARENA.height }

    const spot = boxOf(
      bubbleSpot({
        arena: ARENA,
        button,
        buttons: [button, ...wall],
        avoid: [link],
        size: SIZE,
        gap: GAP,
      }),
    )

    for (const other of [button, ...wall]) {
      const apart =
        spot.right <= other.left ||
        other.right <= spot.left ||
        spot.bottom <= other.top ||
        other.bottom <= spot.top
      expect(apart).toBe(true)
    }
  })

  it('stays inside the arena when every spot near the button is taken', () => {
    const button = buttonAt(20, 20)
    const crowd: ScreenBox = { left: 0, top: 0, right: ARENA.width, bottom: ARENA.height }

    const spot = boxOf(
      bubbleSpot({
        arena: ARENA,
        button,
        buttons: [button, crowd],
        avoid: [],
        size: SIZE,
        gap: GAP,
      }),
    )

    expect(spot.left).toBeGreaterThanOrEqual(0)
    expect(spot.top).toBeGreaterThanOrEqual(0)
    expect(spot.right).toBeLessThanOrEqual(ARENA.width)
    expect(spot.bottom).toBeLessThanOrEqual(ARENA.height)
  })
})
