import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './src/crossBrowser',
  testMatch: '**/*.spec.ts',
  timeout: 120_000,
  reporter: 'list',
})
