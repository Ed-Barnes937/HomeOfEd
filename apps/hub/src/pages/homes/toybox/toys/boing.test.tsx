import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { appById } from '../../../appRegistry.ts'
import { toyFor } from '../toyFor.ts'

const boing = appById('boing')!

function drawn(copies = 1): string {
  const { Art } = toyFor(boing).toy
  return renderToStaticMarkup(
    <svg>
      {Array.from({ length: copies }, (_, copy) => (
        <Art key={copy} app={boing} />
      ))}
    </svg>,
  )
}

function ids(markup: string, pattern: RegExp): string[] {
  return [...markup.matchAll(pattern)].map((match) => match[1]!)
}

describe("boing's toy", () => {
  it("is boing's own cannon and marble, at the prototype's size", () => {
    const { toy, kind } = toyFor(boing)
    expect(kind).toBe('bespoke')
    expect(toy.size).toEqual({ width: 200, height: 135 })
  })

  it('tilts the barrel behind its wheel and rests the marble beside it, each a part of its own', () => {
    const markup = drawn()
    const barrel = markup.indexOf('<g data-part="barrel">')
    const wheel = markup.indexOf('<circle cx="80" cy="110" r="22"')
    const marble = markup.indexOf('<g data-part="marble">')
    expect(barrel).toBeGreaterThan(0)
    expect(wheel).toBeGreaterThan(barrel)
    expect(marble).toBeGreaterThan(wheel)
    expect(markup).toContain('transform="rotate(-28 78 90)"')
  })

  it("shades each copy's marble with its own blue glass", () => {
    const markup = drawn(2)
    const glass = ids(markup, /<radialGradient id="([^"]+)"/g)
    expect(new Set(glass).size).toBe(2)
    expect(ids(markup, /fill="url\(#([^)]+)\)"/g)).toEqual(glass)
    expect(markup).toContain('stop-color="#8cc4e6"')
    expect(markup).toContain('stop-color="#2f5f99"')
  })
})
