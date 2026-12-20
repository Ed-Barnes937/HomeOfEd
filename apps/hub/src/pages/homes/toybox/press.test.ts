import { describe, expect, it } from 'vitest'

import { createToyPress } from './press.ts'

describe('a press on a toy', () => {
  it('opens the card when it moves less than a small distance', () => {
    const press = createToyPress()
    press.down(100, 100)
    press.move(103, 104)
    expect(press.opens()).toBe(true)
  })

  it('never opens the card once it has moved further, even if it comes back', () => {
    const press = createToyPress()
    press.down(100, 100)
    press.move(110, 100)
    press.move(100, 100)
    expect(press.opens()).toBe(false)
  })

  it('opens the card from the keyboard, with no pointer press at all', () => {
    expect(createToyPress().opens()).toBe(true)
  })

  it('forgets a drag once it has been asked, so the next tap opens', () => {
    const press = createToyPress()
    press.down(0, 0)
    press.move(0, 20)
    expect(press.opens()).toBe(false)
    press.down(0, 0)
    expect(press.opens()).toBe(true)
  })

  it('opens from the keyboard after a drag that was let go off the toy, with no click', () => {
    const press = createToyPress()
    press.down(0, 0)
    press.move(0, 20)
    press.up()
    expect(press.opens({ keyboard: true })).toBe(true)
  })

  it('knows a drag from a tap while the press is down, and forgets it once let go', () => {
    const press = createToyPress()
    press.down(0, 0)
    press.move(3, 0)
    expect(press.dragging()).toBe(false)
    press.move(0, 20)
    expect(press.dragging()).toBe(true)
    press.up()
    expect(press.dragging()).toBe(false)
  })

  it('ignores moves when no press is down', () => {
    const press = createToyPress()
    press.move(500, 500)
    expect(press.opens()).toBe(true)
  })
})
