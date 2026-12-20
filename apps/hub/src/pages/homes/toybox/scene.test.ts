import { describe, expect, it } from 'vitest'

import { sceneFor } from './scene.ts'

describe('the toy box scene', () => {
  it('keeps every chrome box clear, padded by 8px', () => {
    const corner = { x: 1036, y: 24, width: 380, height: 56 }
    const toggle = { x: 16, y: 11, width: 34, height: 34 }

    const scene = sceneFor({ width: 1440, height: 800 }, [corner, toggle])

    expect(scene.keepClear).toEqual([
      { x: 1028, y: 16, width: 396, height: 72 },
      { x: 8, y: 3, width: 50, height: 50 },
    ])
  })
})
