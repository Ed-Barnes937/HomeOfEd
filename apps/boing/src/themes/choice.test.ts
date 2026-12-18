import { expect, test } from 'vitest'

import { heaviestTheme } from './choice.ts'
import { toyBox } from './toyBox/index.ts'

test('the heaviest theme is the one that declares the most drawing weight, wherever it sits', () => {
  const light = { ...toyBox, name: 'light', weight: 1 }
  const heavy = { ...toyBox, name: 'heavy', weight: 3 }
  const middling = { ...toyBox, name: 'middling', weight: 2 }

  expect(heaviestTheme([light, heavy, middling])).toBe(heavy)
  expect(heaviestTheme([heavy, middling, light])).toBe(heavy)
})
