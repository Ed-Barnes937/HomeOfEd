import { describe, expect, it } from 'vitest'

import { APPS } from '../../appRegistry.ts'
import { fallbackToy } from './fallbackToy.ts'
import { soonToy } from './soonToy.ts'
import type { Toy } from './toy.ts'
import { BESPOKE_TOYS, toyFor } from './toyFor.ts'

const bespoke: Toy = { create: (setup) => fallbackToy.create(setup) }

describe('which toy an app gets in the sandbox', () => {
  it('gives an app its own toy when it has one', () => {
    const toys = new Map([['silt', bespoke]])
    const choice = toyFor({ id: 'silt', href: 'https://silt.homeofed.com' }, toys)
    expect(choice.toy).toBe(bespoke)
    expect(choice.kind).toBe('bespoke')
  })

  it('gives a released app with no toy of its own the fallback toy', () => {
    const choice = toyFor({ id: 'brand-new', href: 'https://brand-new.homeofed.com' }, new Map())
    expect(choice.toy).toBe(fallbackToy)
    expect(choice.kind).toBe('fallback')
  })

  it('gives a not-yet-released app with no toy of its own the "?" toy', () => {
    const choice = toyFor({ id: 'heig', href: null }, new Map())
    expect(choice.toy).toBe(soonToy)
    expect(choice.kind).toBe('soon')
  })

  it('names every bespoke toy file after an app in the registry', () => {
    const ids = APPS.map((app) => app.id)
    for (const id of BESPOKE_TOYS.keys()) expect(ids).toContain(id)
  })
})
