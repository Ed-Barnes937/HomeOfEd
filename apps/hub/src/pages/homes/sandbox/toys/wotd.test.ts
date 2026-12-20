import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  createToy,
  type DrawCall,
  drawnFrame,
  evenGlyphs,
  PALETTE,
  type TextMeasure,
} from '../../../../testing/fakeToyWorld.ts'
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
    expect(shown(drawnFrame(word))).toBe('do you know the meaning of "petrichor"?')
    expect(drawnFrame(word)).toEqual(drawnFrame(word))

    word.poke(SLOT.x, SLOT.y)

    expect(shown(drawnFrame(word))).toBe('do you know the meaning of "gossamer"?')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('asks the question while the word is typed, and keeps it through a poke', () => {
    const word = createToy(toy, 'wotd', SLOT)
    for (let now = 0; now <= 480; now += 120) word.step(now, 1)
    expect(shown(drawnFrame(word)).replace('_', '')).toBe('do you know the meaning of "petr"?')

    word.poke(SLOT.x, SLOT.y)
    word.step(600, 1)

    expect(shown(drawnFrame(word)).replace('_', '')).toBe('do you know the meaning of "g"?')
  })

  it('sets the caption small and muted, with the word line larger in the foreground colour', () => {
    const frame = drawnFrame(createToy(toy, 'wotd', SLOT, { reducedMotion: true }))
    const caption = styleOf(frame, 'do you know the meaning of')
    const line = styleOf(frame, '"petrichor"?')

    expect(caption.colour).toBe(PALETTE.muted)
    expect(line.colour).toBe(PALETTE.fg)
    expect(caption.size).toBeLessThan(line.size)
  })

  it('wraps the caption onto its own line above the word when the question is wider than its room', () => {
    const narrow = drawnFrame(createToy(toy, 'wotd', SLOT, { reducedMotion: true }))
    expect(textAt(narrow, '"petrichor"?').y).toBe(SLOT.y)
    expect(textAt(narrow, 'do you know the meaning of').y).toBeLessThan(SLOT.y)

    const wide = { ...SLOT, size: 800 }
    const roomy = drawnFrame(createToy(toy, 'wotd', wide, { reducedMotion: true }))
    expect(textAt(roomy, 'do you know the meaning of').y).toBe(SLOT.y)
    expect(textAt(roomy, 'do you know the meaning of').x).toBeLessThan(
      textAt(roomy, '"petrichor"?').x,
    )
  })

  it('shrinks each line to keep both inside a room too narrow for them', () => {
    const narrow = { ...SLOT, size: 120 }
    const frame = drawnFrame(createToy(toy, 'wotd', narrow, { reducedMotion: true }))

    for (const text of ['do you know the meaning of', '"petrichor"?']) {
      const left = textAt(frame, text).x
      expect(left).toBeGreaterThanOrEqual(narrow.x - narrow.size / 2)
      expect(left + evenGlyphs(text, styleOf(frame, text).size)).toBeLessThanOrEqual(
        narrow.x + narrow.size / 2 + 0.001,
      )
    }
  })

  it('keeps the caption about 0.62 of the word size when only the word is too wide for its room', () => {
    const wideWords: TextMeasure = (text, size) =>
      text.startsWith('"') ? text.length * size : text.length * size * 0.3
    const room = { ...SLOT, size: 250 }
    const frame = drawnFrame(
      createToy(toy, 'wotd', room, { reducedMotion: true }),
      PALETTE,
      wideWords,
    )
    const word = styleOf(frame, '"petrichor"?').size

    expect(word).toBeLessThan(24)
    expect(styleOf(frame, 'do you know the meaning of').size / word).toBeCloseTo(0.62, 2)
  })

  it('on one line is poked a full word size above its baseline', () => {
    const wide = { ...SLOT, size: 800 }
    const word = createToy(toy, 'wotd', wide, { reducedMotion: true })
    const frame = drawnFrame(word)
    expect(textAt(frame, 'do you know the meaning of').y).toBe(wide.y)

    expect(word.hits(wide.x, wide.y - 0.5 * 24)).toBe(true)
    expect(word.hits(wide.x, wide.y - 0.95 * 24)).toBe(true)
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

  it('shows a cursor while it types and holds the finished question with none, so the closing quote keeps still', () => {
    const word = createToy(toy, 'wotd', SLOT)
    const frames: string[] = []
    for (let now = 0; now <= 1000; now += 40) {
      word.step(now, 1)
      frames.push(shown(drawnFrame(word)))
    }
    expect(
      frames.filter((frame) => frame.includes('"pe')).every((frame) => frame.includes('_')),
    ).toBe(true)

    for (let now = 1040; now <= 4000; now += 40) {
      word.step(now, 1)
      frames.push(shown(drawnFrame(word)))
    }
    expect(frames.at(-1)).toBe('do you know the meaning of "petrichor"?')
    expect(new Set(frames.slice(-40)).size).toBe(1)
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

  it('is poked on the word or its caption, with its label below', () => {
    const word = createToy(toy, 'wotd', SLOT, { reducedMotion: true })
    expect(word.hits(SLOT.x + 100, SLOT.y - 8)).toBe(true)
    expect(word.hits(SLOT.x, textAt(drawnFrame(word), 'do you know the meaning of').y - 6)).toBe(
      true,
    )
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
  return texts(frame)
    .map((call) => call.args[0])
    .join(' ')
}

function typed(word: ReturnType<typeof createToy>): string {
  return shown(drawnFrame(word))
    .match(/"(.*)"\?$/)![1]!
    .replace(/_$/, '')
}

function texts(frame: DrawCall[]): DrawCall[] {
  return frame.filter((call) => call.name === 'fillText')
}

function textAt(frame: DrawCall[], text: string): { x: number; y: number } {
  const call = texts(frame).find((each) => each.args[0] === text)!
  return { x: call.args[1] as number, y: call.args[2] as number }
}

function styleOf(frame: DrawCall[], text: string): { colour: string; size: number } {
  const before = frame.slice(
    0,
    frame.findIndex((call) => call.name === 'fillText' && call.args[0] === text),
  )
  const last = (name: string): string =>
    before.findLast((call) => call.name === name)!.args[0] as string
  return {
    colour: last('set fillStyle'),
    size: Number(/(\d+(\.\d+)?)px/.exec(last('set font'))![1]),
  }
}
