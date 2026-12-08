import { describe, expect, it } from 'vitest'

import type { Owner } from '../game/game.ts'
import { contrastRatio } from './contrast.ts'
import { builtThemes } from './registry.ts'

const BAR = 3

describe.each(builtThemes)('$id: what a child reads on a selected planet', ({ theme }) => {
  const { background, fill, pick, sliceLine } = theme.planetColours
  const ring = theme.colours
  const outlined = (Object.keys(theme.outlines) as Owner[]).filter(
    (owner) => theme.outlines[owner] !== 'none',
  )

  it('gives you, the foe and the neutrals three different planet fills', () => {
    expect(new Set(Object.values(fill)).size).toBe(3)
  })

  it('sets the pick fill apart from your planet fill', () => {
    expect(contrastRatio(pick, fill.you)).toBeGreaterThanOrEqual(BAR)
  })

  it('sets your ring apart from your planet fill and from the pick fill', () => {
    expect(contrastRatio(ring.you, fill.you)).toBeGreaterThanOrEqual(BAR)
    expect(contrastRatio(ring.you, pick)).toBeGreaterThanOrEqual(BAR)
  })

  it.each(outlined)('sets the %s ring apart from its planet fill and the board', (owner) => {
    expect(contrastRatio(ring[owner], fill[owner])).toBeGreaterThanOrEqual(BAR)
    expect(contrastRatio(ring[owner], background)).toBeGreaterThanOrEqual(BAR)
  })

  it.each([
    ['unpicked', fill.you],
    ['picked', pick],
  ])('keeps slice lines readable on %s slices', (_, under) => {
    const best = Math.max(
      contrastRatio(sliceLine.core, under),
      contrastRatio(sliceLine.halo, under),
    )
    expect(best).toBeGreaterThanOrEqual(BAR)
  })

  it('marks the menu buttons filled in your colour in a colour that reads on it', () => {
    const on = theme.tokens['--fleet-on-you'] ?? theme.tokens['--fleet-ink']!
    expect(contrastRatio(on, theme.tokens['--fleet-you']!)).toBeGreaterThanOrEqual(BAR)
  })
})
