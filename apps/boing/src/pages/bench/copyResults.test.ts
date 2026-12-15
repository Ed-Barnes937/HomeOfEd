import { describe, expect, it } from 'vitest'

import { copyResults } from './copyResults.ts'

describe('copyResults', () => {
  it('reports a copy when the clipboard API accepts the text', async () => {
    const written: string[] = []
    const copied = await copyResults('block', {
      clipboard: {
        writeText: (text) => {
          written.push(text)
          return Promise.resolve()
        },
      },
      fallback: () => false,
    })
    expect(copied).toBe(true)
    expect(written).toEqual(['block'])
  })

  it('uses the fallback when the clipboard API is missing, and reports what the fallback says', async () => {
    expect(await copyResults('block', { clipboard: undefined, fallback: () => true })).toBe(true)
    expect(await copyResults('block', { clipboard: undefined, fallback: () => false })).toBe(false)
  })

  it('uses the fallback when the clipboard API rejects', async () => {
    const clipboard = {
      writeText: () => Promise.reject(new Error('denied')),
    }
    expect(await copyResults('block', { clipboard, fallback: () => true })).toBe(true)
  })

  it('reports no copy when the clipboard API and the fallback both fail, even if the fallback throws', async () => {
    const clipboard = {
      writeText: () => Promise.reject(new Error('denied')),
    }
    const throwing = () => {
      throw new Error('nope')
    }
    expect(await copyResults('block', { clipboard, fallback: () => false })).toBe(false)
    expect(await copyResults('block', { clipboard: undefined, fallback: throwing })).toBe(false)
  })
})
