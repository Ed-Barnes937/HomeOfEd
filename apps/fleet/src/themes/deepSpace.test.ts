import { describe, expect, it } from 'vitest'

import { deepSpace } from './deepSpace.ts'

describe('the Deep space theme', () => {
  it('marks owners by outline: solid for you, dashed for the foe, none for neutrals', () => {
    expect(deepSpace.outlines).toEqual({ you: 'solid', foe: 'dashed', neutral: 'none' })
  })

  it('colours each owner differently', () => {
    const { you, foe, neutral } = deepSpace.colours
    expect(new Set([you, foe, neutral]).size).toBe(3)
  })
})
