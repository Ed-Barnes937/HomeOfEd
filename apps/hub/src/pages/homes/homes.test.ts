import { describe, expect, it } from 'vitest'

import { DEFAULT_HOME, HOMES } from './homes.ts'

describe('the homes registry', () => {
  it('registers the default home', () => {
    expect(HOMES.map((home) => home.id)).toContain(DEFAULT_HOME)
  })

  it('gives every home its own id and an on-screen label', () => {
    const ids = HOMES.map((home) => home.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(HOMES.every((home) => home.label.trim() !== '')).toBe(true)
  })

  it('names the polish home "Cards"', () => {
    expect(HOMES.find((home) => home.id === 'polish')?.label).toBe('Cards')
  })

  it('registers the sandbox home as "Sandbox" with its own thumbnail', () => {
    const sandbox = HOMES.find((home) => home.id === 'sandbox')
    expect(sandbox?.label).toBe('Sandbox')
    expect(sandbox?.thumbnail).not.toBeNull()
  })

  it('registers the console home as "Console" with its own thumbnail', () => {
    const consoleHome = HOMES.find((home) => home.id === 'console')
    expect(consoleHome?.label).toBe('Console')
    expect(consoleHome?.thumbnail).not.toBeNull()
  })

  it('registers the toy box home as "Toy box" with its own thumbnail', () => {
    const toybox = HOMES.find((home) => home.id === 'toybox')
    expect(toybox?.label).toBe('Toy box')
    expect(toybox?.thumbnail).not.toBeNull()
  })
})
