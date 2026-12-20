import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { PlayerBar } from './PlayerBar.tsx'

afterEach(() => vi.unstubAllGlobals())

describe('PlayerBar', () => {
  it('on boing.homeofed.com, the player links to the account page to switch, and home to hub', () => {
    vi.stubGlobal('window', { location: { href: 'https://boing.homeofed.com/' } })
    const html = renderToStaticMarkup(<PlayerBar name="Ada" />)
    expect(html).toContain('href="https://homeofed.com/account"')
    expect(html).toContain('aria-label="Playing as Ada. Switch player"')
    expect(html).toContain('href="https://homeofed.com" aria-label="Home"')
  })
})
