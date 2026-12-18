import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './src/crossBrowser',
  testMatch: '**/*.spec.ts',
  timeout: 120_000,
  workers: 1,
  reporter: 'list',
  projects: [
    { name: 'cross-browser', testIgnore: '**/stressTripwire.spec.ts' },
    { name: 'tripwire', testMatch: '**/stressTripwire.spec.ts' },
  ],
})
