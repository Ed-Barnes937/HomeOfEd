import { expect } from '@playwright/experimental-ct-react'

import { ConsolePom } from './testing/ConsolePom.ts'
import { recordPaintedHomes, watchHomeChunks } from './testing/homeChunks.ts'
import { HomePagePom } from './testing/HomePagePom.ts'
import { test } from './testing/iwftTest.tsx'
import { SandboxPom } from './testing/SandboxPom.ts'

test('the home is its own chunk, requested once the shell has rendered', async ({
  page,
  mountApp,
}) => {
  const chunk = await HomePagePom.givenHomeChunkHeldBack(page)
  const { root } = await mountApp()

  await root.verifyOnlyTheShellIsShown()
  await chunk.verifyRequested(1)

  chunk.release()
  await new SandboxPom(page).verifyIsShown()
})

test('a first-time visitor gets the sandbox, and the polish chunk is never requested', async ({
  page,
  mountApp,
}) => {
  const chunks = await watchHomeChunks(page, 'SandboxHome')
  const paintedHomes = await recordPaintedHomes(page)
  await mountApp()

  await chunks.verifyRequested('SandboxHome', 1)
  chunks.release()
  await new SandboxPom(page).verifyIsShown()
  expect(await paintedHomes()).toEqual(['sandbox'])
  expect(chunks.requests('PolishHome')).toBe(0)
  expect(chunks.requests('ConsoleHome')).toBe(0)
})

test('with polish saved, polish is painted', async ({ page, mountApp }) => {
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

  await new SandboxPom(page).verifyIsShown()
  await root.verifyHomeIsShown('sandbox')
  expect(errors).toEqual([])
})

test('with sandbox saved, only the sandbox chunk is requested and polish is never painted', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'sandbox')
  const chunks = await watchHomeChunks(page, 'SandboxHome')
  const paintedHomes = await recordPaintedHomes(page)
  const { root } = await mountApp()

  await chunks.verifyRequested('SandboxHome', 1)
  await root.verifyOnlyTheShellIsShown()

  chunks.release()
  await new SandboxPom(page).verifyIsShown()
  expect(await paintedHomes()).toEqual(['sandbox'])
  expect(chunks.requests('PolishHome')).toBe(0)
  expect(chunks.requests('ConsoleHome')).toBe(0)
})

test('with polish saved, the sandbox chunk is never requested and sandbox is never painted', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'polish')
  const chunks = await watchHomeChunks(page, 'PolishHome')
  const paintedHomes = await recordPaintedHomes(page)
  const { root } = await mountApp()

  await chunks.verifyRequested('PolishHome', 1)
  await root.verifyOnlyTheShellIsShown()

  chunks.release()
  await root.verifyPolishHomeIsShown()
  expect(await paintedHomes()).toEqual(['polish'])
  expect(chunks.requests('SandboxHome')).toBe(0)
  expect(chunks.requests('ConsoleHome')).toBe(0)
})

test('with console saved, only the console chunk is requested and no other home is painted', async ({
  page,
  mountApp,
}) => {
  await HomePagePom.givenSavedHome(page, 'console')
  const chunks = await watchHomeChunks(page, 'ConsoleHome')
  const paintedHomes = await recordPaintedHomes(page)
  const { root } = await mountApp()

  await chunks.verifyRequested('ConsoleHome', 1)
  await root.verifyOnlyTheShellIsShown()

  chunks.release()
  await new ConsolePom(page).verifyIsShown()
  expect(await paintedHomes()).toEqual(['console'])
  expect(chunks.requests('PolishHome')).toBe(0)
  expect(chunks.requests('SandboxHome')).toBe(0)
})
