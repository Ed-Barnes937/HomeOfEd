import { expect } from '@playwright/experimental-ct-react'

import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'

test('the home is its own chunk, requested once the shell has rendered', async ({
  page,
  mountApp,
}) => {
  const chunk = await HomePagePom.givenHomeChunkHeldBack(page)
  const { root } = await mountApp()

  await root.verifyOnlyTheShellIsShown()
  await chunk.verifyRequested(1)

  chunk.release()
  await root.verifyIsShown()
})

test('with a saved choice of the only registered home, that home is painted', async ({ page, mountApp }) => {
  await HomePagePom.givenSavedHome(page, 'polish')
  const { root } = await mountApp()

  await root.verifyIsShown()
  await root.verifyPolishHomeIsShown()
})

test('a saved id that is not registered falls back to the default home without throwing', async ({
  page,
  mountApp,
}) => {
  const errors = HomePagePom.collectPageErrors(page)
  await HomePagePom.givenSavedHome(page, 'no-such-home')
  const { root } = await mountApp()

  await root.verifyIsShown()
  await root.verifyPolishHomeIsShown()
  expect(errors).toEqual([])
})
