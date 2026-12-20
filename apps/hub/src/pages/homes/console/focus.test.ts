import { describe, expect, it } from 'vitest'

import { type ConsoleFocus, type FocusMove, initialFocus, moveFocus } from './focus.ts'

function after(state: ConsoleFocus, ...moves: FocusMove[]): ConsoleFocus {
  return moves.reduce(moveFocus, state)
}

const right = { type: 'step', by: 1 } as const
const left = { type: 'step', by: -1 } as const
const wheel = (dy: number, at: number, dx = 0): FocusMove => ({ type: 'wheel', dx, dy, at })

describe('the console focus', () => {
  it('starts on the first tile', () => {
    expect(initialFocus(11).index).toBe(0)
  })

  it('steps one tile right and back left', () => {
    expect(after(initialFocus(11), right, right).index).toBe(2)
    expect(after(initialFocus(11), right, right, left).index).toBe(1)
  })

  it('stops at either end rather than wrapping round', () => {
    expect(after(initialFocus(3), left).index).toBe(0)
    expect(after(initialFocus(3), right, right, right, right).index).toBe(2)
  })

  it('jumps straight to a tile, clamped to the row', () => {
    expect(after(initialFocus(11), { type: 'jump', to: 7 }).index).toBe(7)
    expect(after(initialFocus(11), { type: 'jump', to: 40 }).index).toBe(10)
    expect(after(initialFocus(11), { type: 'jump', to: -2 }).index).toBe(0)
  })

  it('has nothing to focus in an empty row', () => {
    expect(after(initialFocus(0), right, { type: 'jump', to: 3 }).index).toBe(0)
  })

  describe('on the wheel', () => {
    it('ignores a nudge too small to count as a step', () => {
      expect(after(initialFocus(11), wheel(20, 0)).index).toBe(0)
    })

    it('adds small nudges up until they make a step', () => {
      expect(after(initialFocus(11), wheel(12, 0), wheel(12, 200)).index).toBe(1)
    })

    it('steps left for a wheel turned up', () => {
      expect(after(initialFocus(11), right, right, wheel(-30, 0)).index).toBe(1)
    })

    it('follows whichever axis moved more, so a trackpad swipe sideways steps too', () => {
      expect(after(initialFocus(11), wheel(5, 0, 30)).index).toBe(1)
      expect(after(initialFocus(11), wheel(30, 0, -10)).index).toBe(1)
    })

    it('steps once for one quick flick of many events', () => {
      const flick = Array.from({ length: 20 }, (_, i) => wheel(40, i * 16))
      expect(after(initialFocus(11), ...flick).index).toBe(1)
    })

    it('stays held while the events keep coming, however long the flick runs on', () => {
      const longFlick = Array.from({ length: 60 }, (_, i) => wheel(40, i * 150))
      expect(after(initialFocus(11), ...longFlick).index).toBe(1)
    })

    it('steps again after a pause longer than 160ms', () => {
      expect(after(initialFocus(11), wheel(40, 0), wheel(40, 160)).index).toBe(1)
      expect(after(initialFocus(11), wheel(40, 0), wheel(40, 161)).index).toBe(2)
    })

    it('stops at the ends like the arrows', () => {
      expect(after(initialFocus(2), wheel(40, 0), wheel(40, 500), wheel(40, 1000)).index).toBe(1)
      expect(after(initialFocus(2), wheel(-40, 0)).index).toBe(0)
    })
  })
})
