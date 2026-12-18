import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.balance.ts'],
    environment: 'node',
    testTimeout: 600_000,
  },
})
