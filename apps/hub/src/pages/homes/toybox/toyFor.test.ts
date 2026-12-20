import { describe, expect, it } from 'vitest'

import { APPS } from '../../appRegistry.ts'
import { fallbackToy } from './FallbackToy.tsx'
import { soonToy } from './SoonToy.tsx'
import type { Toy } from './toy.ts'
import { BESPOKE_TOYS, toyFor, toysByFileName } from './toyFor.ts'

const kite: Toy = { size: { width: 100, height: 80 }, Art: () => null }

describe('which toy an app gets in the toy box', () => {
  it('gives an app its own toy when it has one', () => {
    const choice = toyFor(
      { id: 'kite', href: 'https://kite.homeofed.com' },
      new Map([['kite', kite]]),
    )
    expect(choice).toEqual({ toy: kite, kind: 'bespoke' })
  })

  it('gives a released app with no toy of its own the fallback toy', () => {
    const choice = toyFor({ id: 'brand-new', href: 'https://brand-new.homeofed.com' }, new Map())
    expect(choice).toEqual({ toy: fallbackToy, kind: 'fallback' })
  })

  it('gives a not-yet-released app with no toy of its own the wrapped-up parcel', () => {
    const choice = toyFor({ id: 'heig', href: null }, new Map())
    expect(choice).toEqual({ toy: soonToy, kind: 'soon' })
  })

  it('keys each toy file by its file name', () => {
    const toys = toysByFileName({ './toys/kite.tsx': kite })
    expect([...toys.entries()]).toEqual([['kite', kite]])
  })

  it('names every toy file after an app in the registry', () => {
    const ids = APPS.map((app) => app.id)
    for (const id of BESPOKE_TOYS.keys()) expect(ids).toContain(id)
  })
})
