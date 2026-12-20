import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { appById } from '../../../appRegistry.ts'
import { toyFor } from '../toyFor.ts'

const silt = appById('silt')!

function drawn(copies = 1): string {
  const { Art } = toyFor(silt).toy
  return renderToStaticMarkup(
    <svg>
      {Array.from({ length: copies }, (_, copy) => (
        <Art key={copy} app={silt} />
      ))}
    </svg>,
  )
}

describe("Silt's toy", () => {
  it("is Silt's own sand jar, at the prototype's size", () => {
    const { toy, kind } = toyFor(silt)
    expect(kind).toBe('bespoke')
    expect(toy.size).toEqual({ width: 120, height: 170 })
  })

  it('is one jar part holding five sand layers, top to bottom', () => {
    const markup = drawn()
    expect(markup).toMatch(/^<svg><g data-part="jar"[ >]/)
    const layers = ['#e3b04f', '#8fa77a', '#efdcae', '#c8693f', '#7a5a3a']
    const at = layers.map((fill) => markup.indexOf(`fill="${fill}"`))
    expect(at.every((index) => index > 0)).toBe(true)
    expect(at).toEqual([...at].sort((a, b) => a - b))
  })

  it('clips each copy of the jar to its own outline', () => {
    const markup = drawn(2)
    const defined = [...markup.matchAll(/<clipPath id="([^"]+)"/g)].map((match) => match[1])
    const used = [...markup.matchAll(/clip-path="url\(#([^)]+)\)"/g)].map((match) => match[1])
    expect(new Set(defined).size).toBe(2)
    expect(used).toEqual(defined)
  })
})
