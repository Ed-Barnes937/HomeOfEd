import { test } from './testing/iwftTest.tsx'

test('opens on an empty game page', async ({ mountApp }) => {
  const { root } = await mountApp()
  await root.verifyIsShown()
})
