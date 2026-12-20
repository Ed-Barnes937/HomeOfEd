import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { appById } from '../../../appRegistry.ts'
import { toyFor } from '../toyFor.ts'

const fleet = appById('fleet')!

function drawn(copies = 1, hot = false): string {
  const { Art } = toyFor(fleet).toy
  return renderToStaticMarkup(
    <svg>
      {Array.from({ length: copies }, (_, copy) => (
        <Art key={copy} app={fleet} hot={hot} />
      ))}
    </svg>,
  )
}

function ids(markup: string, pattern: RegExp): string[] {
  return [...markup.matchAll(pattern)].map((match) => match[1]!)
}

describe("Fleet's toy", () => {
  it("is Fleet's own rocket and planet, at the prototype's size", () => {
    const { toy, kind } = toyFor(fleet)
    expect(kind).toBe('bespoke')
    expect(toy.size).toEqual({ width: 156, height: 196 })
  })

  it('stands the rocket in front of the ringed planet, each a part of its own, with no flame at rest', () => {
    const markup = drawn()
    const planet = markup.indexOf('<g data-part="planet"')
    const ship = markup.indexOf('<g data-part="ship"')
    expect(planet).toBeGreaterThan(0)
    expect(ship).toBeGreaterThan(planet)
    expect(markup).toContain('fill="#e0955f"')
    expect(markup).not.toContain('data-part="flame"')
    expect(markup).not.toContain('#f2a03a')
  })

  it('draws the flame under the ship, behind its fins, only while hot', () => {
    const markup = drawn(1, true)
    const ship = markup.indexOf('<g data-part="ship"')
    const flame = markup.indexOf('data-part="flame"')
    const fin = markup.indexOf('<path d="M38 108 Q14 128 12 168 L40 152 Z"')
    expect(flame).toBeGreaterThan(ship)
    expect(fin).toBeGreaterThan(flame)
    expect(markup).toContain('d="M46 158 Q60 196 74 158 Q60 168 46 158Z" fill="#f2a03a"')
  })

  it("paints each copy's red bands inside its own hull", () => {
    const markup = drawn(2)
    const hulls = ids(markup, /<clipPath id="([^"]+)"/g)
    expect(new Set(hulls).size).toBe(2)
    expect(ids(markup, /clip-path="url\(#([^)]+)\)"/g)).toEqual(hulls)
  })
})
