import { type FakeSessionInput } from '@hoe/accounts/testing'
import { expect } from '@playwright/experimental-ct-react'
import { type Page } from '@playwright/test'
import { type JSX } from 'react'

import { PLAIN_STARTER } from './maps/index.ts'
import { setFamilyCookie } from './testing/familySession.ts'
import { type Box, HomePagePom } from './testing/HomePagePom.ts'
import { IwftApp } from './testing/IwftApp.tsx'
import { test } from './testing/iwftTest.tsx'

const ADA: FakeSessionInput = { sub: 'child-ada', role: 'child', parentId: 'parent-1', name: 'Ada' }
const BO: FakeSessionInput = { sub: 'child-bo', role: 'child', parentId: 'parent-1', name: 'Bo' }

type Mount = (component: JSX.Element) => Promise<unknown>

async function openOnDevice(mount: Mount, page: Page): Promise<HomePagePom> {
  await mount(<IwftApp shelfOnDevice />)
  const root = new HomePagePom(page)
  await root.verifyIsShown()
  return root
}

async function switchTo(page: Page, player: FakeSessionInput): Promise<void> {
  await setFamilyCookie(page, player)
  const reloaded = page.waitForEvent('load')
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await reloaded
}

async function partCount(root: HomePagePom): Promise<number> {
  return (await root.partIds()).size
}

test("each child keeps their own maps: one child's builds are not on another's shelf", async ({
  mount,
  page,
}) => {
  await setFamilyCookie(page, ADA)
  const ada = await openOnDevice(mount, page)
  await ada.unlink()
  await ada.pressPart('Peg')
  await ada.tapArena(21, 61)
  await expect.poll(() => partCount(ada)).toBe(PLAIN_STARTER.parts.length + 1)
  await ada.openShelf()
  await ada.shelfMap('New map').click()
  await expect.poll(() => partCount(ada)).toBe(0)

  await switchTo(page, BO)
  const bo = await openOnDevice(mount, page)
  await expect.poll(() => partCount(bo)).toBe(PLAIN_STARTER.parts.length)
  await bo.openShelf()
  expect(await bo.ownMapNames()).toEqual(['Map 1'])

  await switchTo(page, ADA)
  const adaAgain = await openOnDevice(mount, page)
  await expect.poll(() => partCount(adaAgain)).toBe(0)
  await adaAgain.openShelf()
  expect(await adaAgain.ownMapNames()).toEqual(['Map 1', 'Map 2'])
  await adaAgain.shelfMap('Map 1').click()
  await expect.poll(() => partCount(adaAgain)).toBe(PLAIN_STARTER.parts.length + 1)
})

test('maps built before anyone signed in are copied to each child, and stay theirs after', async ({
  mount,
  page,
}) => {
  const signedOut = await openOnDevice(mount, page)
  await signedOut.unlink()
  await signedOut.pressPart('Peg')
  await signedOut.tapArena(21, 61)
  await expect.poll(() => partCount(signedOut)).toBe(PLAIN_STARTER.parts.length + 1)

  await switchTo(page, ADA)
  const ada = await openOnDevice(mount, page)
  await expect.poll(() => partCount(ada)).toBe(PLAIN_STARTER.parts.length + 1)
  await ada.pressPart('Peg')
  await ada.tapArena(25, 50)
  await expect.poll(() => partCount(ada)).toBe(PLAIN_STARTER.parts.length + 2)

  await switchTo(page, BO)
  const bo = await openOnDevice(mount, page)
  await expect.poll(() => partCount(bo)).toBe(PLAIN_STARTER.parts.length + 1)
})

test('with storage refused, a signed-in child still builds on a shelf held in memory', async ({
  mount,
  page,
}) => {
  await setFamilyCookie(page, ADA)
  await page.evaluate(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('storage refused', 'SecurityError')
      },
    })
  })
  const root = await openOnDevice(mount, page)
  await expect.poll(() => partCount(root)).toBe(PLAIN_STARTER.parts.length)
  await root.unlink()
  await root.pressPart('Peg')
  await root.tapArena(21, 61)
  await expect.poll(() => partCount(root)).toBe(PLAIN_STARTER.parts.length + 1)
  await root.openShelf()
  expect(await root.ownMapNames()).toEqual(['Map 1'])
})

test('a signed-in child sees their initial and a home button, with no words', async ({
  mountApp,
  page,
}) => {
  await setFamilyCookie(page, ADA)
  const { root } = await mountApp()
  await root.verifyIsShown()

  await expect(root.player).toHaveText('A')
  await expect(root.player).toHaveAccessibleName('Playing as Ada')
  await expect(root.home).toHaveAttribute('href', 'https://homeofed.com')
  await expect(root.home).toHaveText('')
})

test('signed out, there is a home button and no player', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()

  await expect(root.home).toBeVisible()
  await expect(root.player).toHaveCount(0)
})

function overlaps(a: Box, b: Box): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 844, height: 390 },
]) {
  test.describe(`at ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport })

    test('the home button and the player keep the arena its size and clear every other control', async ({
      mount,
      page,
    }) => {
      const signedOut = await openOnDevice(mount, page)
      const arenaSignedOut = await signedOut.boxOf(signedOut.arena)

      await switchTo(page, ADA)
      const root = await openOnDevice(mount, page)
      expect(await root.boxOf(root.arena)).toEqual(arenaSignedOut)

      for (const phase of ['build', 'running']) {
        if (phase === 'running') await root.press('Play')
        const others = [root.arena, root.tray, root.shelfButton, root.runControls, root.editTools]
        for (const mine of [root.home, root.player]) {
          const box = await root.boxOf(mine)
          expect(box.right - box.left).toBeGreaterThanOrEqual(44)
          expect(box.bottom - box.top).toBeGreaterThanOrEqual(44)
          expect(box.left).toBeGreaterThanOrEqual(0)
          expect(box.bottom).toBeLessThanOrEqual(viewport.height)
          for (const other of others) {
            expect(
              overlaps(box, await root.boxOf(other)),
              `${phase}: clear of ${other.toString()}`,
            ).toBe(false)
          }
        }
        expect(overlaps(await root.boxOf(root.home), await root.boxOf(root.player))).toBe(false)
      }
    })
  })
}
