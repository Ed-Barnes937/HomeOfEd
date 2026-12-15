import { expect } from '@playwright/experimental-ct-react'

import { test } from './testing/iwftTest.tsx'

test('the bench runs the stress map for a few seconds and shows one complete results block', async ({
  mountApp,
  page,
}) => {
  await mountApp()
  await page.evaluate(() => {
    window.history.pushState({}, '', '/bench?seconds=3')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })

  await expect(page.getByTestId('bench-page')).toBeVisible()
  await expect(page.getByRole('button')).toHaveCount(5)
  await page.getByRole('button', { name: 'Low Power 2x, 60 s' }).click()
  await page.getByRole('button', { name: 'Plugged in 1x, 60 s' }).click({ timeout: 15_000 })

  const block = page.getByRole('textbox', { name: 'Results block' })
  await expect(block).toContainText('run: plugged in, 1x, 3 s', { timeout: 15_000 })

  const text = await block.inputValue()
  expect(text.match(/^boing bench$/gm)).toHaveLength(1)
  expect(text).toContain('run: Low Power, 2x, 3 s')
  for (const line of [
    'commit: ',
    'browser: ',
    'page visible throughout: yes',
    'frame time ms: p50 ',
    'frames within 40 ms: ',
    'frames within 20 ms: ',
    'mean step ms: ',
    'longest step ms: ',
    'sim time lost s: ',
    'play to first moving frame ms: ',
  ]) {
    expect(text).toContain(line)
  }
  expect(text).not.toContain('play to first moving frame ms: none')
  await expect(page.getByRole('button', { name: 'Copy all runs' })).toBeVisible()
})
