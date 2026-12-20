import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { appById } from '../../../appRegistry.ts'
import { toyFor } from '../toyFor.ts'

const armoury = appById('armoury')!

function drawn(copies = 1, hot = false): string {
  const { Art } = toyFor(armoury).toy
  return renderToStaticMarkup(
    <svg>
      {Array.from({ length: copies }, (_, copy) => (
        <Art key={copy} app={armoury} hot={hot} />
      ))}
    </svg>,
  )
}

function ids(markup: string, pattern: RegExp): string[] {
  return [...markup.matchAll(pattern)].map((match) => match[1]!)
}

describe("Armoury's toy", () => {
  it("is Armoury's own potion and wand, at the prototype's size", () => {
    const { toy, kind } = toyFor(armoury)
    expect(kind).toBe('bespoke')
    expect(toy.size).toEqual({ width: 150, height: 178 })
  })

  it('lays the wand behind the potion, each a part of its own, with no spark at rest', () => {
    const markup = drawn()
    const wand = markup.indexOf('<g data-part="wand"')
    const potion = markup.indexOf('<g data-part="potion"')
    expect(wand).toBeGreaterThan(0)
    expect(potion).toBeGreaterThan(wand)
    expect(markup).not.toContain('data-part="spark"')
  })

  it('draws the spark at the wand tip only while hot', () => {
    const markup = drawn(1, true)
    const wand = markup.indexOf('<g data-part="wand"')
    const spark = markup.indexOf('<g data-part="spark"')
    const potion = markup.indexOf('<g data-part="potion"')
    expect(spark).toBeGreaterThan(wand)
    expect(potion).toBeGreaterThan(spark)
    expect(markup.match(/<g data-part="spark".*?<\/g>/)![0].match(/<path /g)).toHaveLength(3)
  })

  it('fills each copy of the potion with its own purple, clipped to its own flask', () => {
    const markup = drawn(2)
    const clips = ids(markup, /<clipPath id="([^"]+)"/g)
    const liquids = ids(markup, /<linearGradient id="([^"]+)"/g)
    expect(new Set([...clips, ...liquids]).size).toBe(4)
    expect(ids(markup, /clip-path="url\(#([^)]+)\)"/g)).toEqual(clips)
    expect(ids(markup, /fill="url\(#([^)]+)\)"/g)).toEqual(liquids)
    expect(markup).toContain('stop-color="#c58aea"')
    expect(markup).toContain('stop-color="#5d2f9e"')
  })
})
