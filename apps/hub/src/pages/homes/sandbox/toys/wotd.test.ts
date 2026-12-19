import { afterEach, describe, expect, it, vi } from 'vitest'

import { createToy, type DrawCall, drawnFrame } from '../../../../testing/fakeToyWorld.ts'
import { toy } from './wotd.ts'

const SLOT = { x: 720, y: 520, size: 300 }
const SAMPLE_WORDS = ['petrichor', 'gossamer', 'susurrus', 'limerence']

describe('wotd', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('under reduced motion shows a whole sample word with no cursor, schedules nothing, and a poke shows the next', () => {
    vi.useFakeTimers()
    const word = createToy(toy, 'wotd', SLOT, { reducedMotion: true })
    expect(shown(drawnFrame(word))).toBe('petrichor')
    expect(drawnFrame(word)).toEqual(drawnFrame(word))

    word.poke(SLOT.x, SLOT.y)

    expect(shown(drawnFrame(word))).toBe('gossamer')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('types one letter per tick of its own clock, holds the word, erases it and types the next', () => {
    const word = createToy(toy, 'wotd', SLOT)
    word.step(1000, 1)
    expect(typed(word)).toBe('')
    word.step(1050, 1)
    expect(typed(word)).toBe('')
    word.step(1120, 1)
    expect(typed(word)).toBe('p')
    word.step(1240, 1)
    expect(typed(word)).toBe('pe')

    const seen = new Set<string>()
    for (let now = 1360; now < 60_000; now += 16) {
      word.step(now, 1)
      seen.add(typed(word))
    }

    expect(seen).toContain('petrichor')
    expect(seen).toContain('gossamer')
    expect([...seen].every((s) => SAMPLE_WORDS.some((w) => w.startsWith(s)))).toBe(true)
  })

  it('a poke starts typing the next sample word from its first letter', () => {
    const word = createToy(toy, 'wotd', SLOT)
    for (let now = 0; now <= 600; now += 120) word.step(now, 1)
    expect(typed(word)).toBe('petri')

    word.poke(SLOT.x, SLOT.y)
    expect(typed(word)).toBe('')
    word.step(720, 1)

    expect(typed(word)).toBe('g')
  })

  it('is poked on the line where the word sits, with its label below', () => {
    const word = createToy(toy, 'wotd', SLOT, { reducedMotion: true })
    expect(word.hits(SLOT.x + 100, SLOT.y - 8)).toBe(true)
    expect(word.hits(SLOT.x, SLOT.y + 60)).toBe(false)
    expect(word.hits(SLOT.x + 200, SLOT.y - 8)).toBe(false)
    expect(word.label()).toEqual({ x: SLOT.x, y: SLOT.y + 12, side: 'below' })
  })

  it('hands the canvas back as it found it, so toys drawn after it are not restyled', () => {
    const word = createToy(toy, 'wotd', SLOT, { reducedMotion: true })
    const frame = drawnFrame(word)

    expect(frame[0]!.name).toBe('save')
    expect(frame.at(-1)!.name).toBe('restore')
  })
})

function shown(frame: DrawCall[]): string {
  return frame.find((call) => call.name === 'fillText')!.args[0] as string
}

function typed(word: ReturnType<typeof createToy>): string {
  return shown(drawnFrame(word)).replace(/_$/, '')
}
