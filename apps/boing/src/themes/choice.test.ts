import { expect, test } from 'vitest'

import { choiceOf, heaviestTheme, THEMES } from './choice.ts'
import { toyBox } from './toyBox/index.ts'

test('the heaviest theme is the one that declares the most drawing weight, wherever it sits', () => {
  const light = { ...toyBox, name: 'light', weight: 1 }
  const heavy = { ...toyBox, name: 'heavy', weight: 3 }
  const middling = { ...toyBox, name: 'middling', weight: 2 }

  expect(heaviestTheme([light, heavy, middling])).toBe(heavy)
  expect(heaviestTheme([heavy, middling, light])).toBe(heavy)
})

test('a device that chose neon gets neon back', () => {
  const choice = choiceOf({ theme: 'neon', sideColours: ['blue', 'red'] }, THEMES)

  expect(choice.theme.name).toBe('neon')
  expect(choice.pair).toEqual(['blue', 'red'])
})

test('neon declares less drawing weight than toy box, which draws more passes per sprite', () => {
  const neon = THEMES.find(({ name }) => name === 'neon')!

  expect(heaviestTheme([neon, toyBox])).toBe(toyBox)
})

test('cardboard and paper declares less drawing weight than toy box, which draws more passes per sprite', () => {
  const cardboard = THEMES.find(({ name }) => name === 'cardboard and paper')!

  expect(heaviestTheme([cardboard, toyBox])).toBe(toyBox)
})

test('pixels declares less drawing weight than toy box, which draws more passes per sprite', () => {
  const pixels = THEMES.find(({ name }) => name === 'pixels')!

  expect(heaviestTheme([pixels, toyBox])).toBe(toyBox)
})
