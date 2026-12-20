import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { appById } from '../../appRegistry.ts'
import { soonToy } from './SoonToy.tsx'

const app = appById('boids')!

function drawn(hot: boolean): string {
  const { Art } = soonToy
  return renderToStaticMarkup(
    <svg>
      <Art app={app} hot={hot} />
    </svg>,
  )
}

describe('the not-yet-released parcel', () => {
  it('is a part of its own, with no question mark at rest', () => {
    const markup = drawn(false)
    expect(markup).toMatch(/^<svg><g data-soon-toy="" data-part="parcel"/)
    expect(markup).not.toContain('data-part="question"')
    expect(markup).not.toContain('>?</text>')
  })

  it('pops a question mark above its corner, inside the parcel, only while hot', () => {
    const markup = drawn(true)
    expect(markup).toMatch(/^<svg><g data-soon-toy="" data-part="parcel"/)
    expect(markup).toMatch(
      /<text data-part="question"[^>]* x="122" y="18" font-family="Caveat, cursive" font-weight="700" font-size="22" fill="#c07a35">\?<\/text><\/g><\/svg>$/,
    )
  })
})
