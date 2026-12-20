import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { appById } from '../../../appRegistry.ts'
import { toyFor } from '../toyFor.ts'

const boop = appById('boop')!

function drawn(): string {
  const { Art } = toyFor(boop).toy
  return renderToStaticMarkup(
    <svg>
      <Art app={boop} />
    </svg>,
  )
}

describe("boop's toy", () => {
  it("is boop's own drum machine, at the prototype's size", () => {
    const { toy, kind } = toyFor(boop)
    expect(kind).toBe('bespoke')
    expect(toy.size).toEqual({ width: 172, height: 120 })
  })

  it('has four pads, red, yellow, blue and pink, each a part of its own', () => {
    const pads = drawn().match(/<g data-part="pad"[^>]*>.*?<\/g>/g) ?? []
    expect(pads).toHaveLength(4)
    expect(pads.map((pad) => pad.match(/fill="(#[0-9a-f]{6})"/g)?.[1])).toEqual([
      'fill="#e0533f"',
      'fill="#f2c230"',
      'fill="#3f7fd6"',
      'fill="#e77fb0"',
    ])
  })
})
