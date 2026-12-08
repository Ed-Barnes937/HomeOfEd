import { memoryStorage } from '@hoe/accounts'
import { describe, expect, it } from 'vitest'

import { HintGuide } from './hintGuide.ts'
import { HINTS_KEY, openHints } from './hintsSave.ts'

const bothModes = ['toggle', 'count-up'] as const

function guide(storage = memoryStorage(), modes: readonly ('toggle' | 'count-up')[] = bothModes) {
  return new HintGuide(openHints(storage), modes)
}

describe('the hint guide in toggle mode', () => {
  it('walks select, pick, send, then shows nothing', () => {
    const g = guide()

    expect(g.observe('toggle', null, 0)).toBe('select')
    expect(g.observe('toggle', 0, 0)).toBe('pick')
    expect(g.observe('toggle', 0, 1)).toBe('send')
    g.sent('toggle')
    expect(g.observe('toggle', 0, 0)).toBeNull()
  })

  it('shows nothing while the selection is lost after the select step is done', () => {
    const g = guide()
    g.observe('toggle', 0, 0)

    expect(g.observe('toggle', null, 0)).toBeNull()
    expect(g.observe('toggle', 0, 0)).toBe('pick')
  })

  it('treats a send as every step done', () => {
    const g = guide()
    g.observe('toggle', null, 0)
    g.sent('toggle')

    expect(g.observe('toggle', null, 0)).toBeNull()
  })
})

describe('the hint guide in count-up mode', () => {
  it('needs a second count after the select tap, then the send', () => {
    const g = guide()

    expect(g.observe('count-up', null, 0)).toBe('select')
    expect(g.observe('count-up', 0, 1)).toBe('pick')
    expect(g.observe('count-up', 0, 2)).toBe('send')
  })
})

describe('what the guide remembers', () => {
  it('never brings a finished step back after a reload', () => {
    const storage = memoryStorage()
    const first = guide(storage)
    first.observe('toggle', 0, 1)

    expect(guide(storage).observe('toggle', 0, 0)).toBe('send')
    first.sent('toggle')
    expect(guide(storage).observe('toggle', null, 0)).toBeNull()
  })

  it('keeps each pick mode apart, so the phone is taught after the tablet', () => {
    const storage = memoryStorage()
    guide(storage).sent('toggle')
    expect(guide(storage).observe('toggle', null, 0)).toBeNull()

    expect(guide(storage).observe('count-up', null, 0)).toBe('select')
  })

  it('only teaches the modes it was given', () => {
    const g = guide(memoryStorage(), ['count-up'])

    expect(g.observe('toggle', null, 0)).toBeNull()
    expect(g.observe('count-up', null, 0)).toBe('select')
  })

  it('starts from nothing when the stored value is unreadable', () => {
    const storage = memoryStorage()
    storage.setItem(HINTS_KEY, '{not json')

    expect(guide(storage).observe('toggle', null, 0)).toBe('select')
  })

  it('keeps its progress in memory when there is no storage', () => {
    const g = new HintGuide(openHints(null), bothModes)
    g.sent('toggle')

    expect(g.observe('toggle', null, 0)).toBeNull()
  })
})
