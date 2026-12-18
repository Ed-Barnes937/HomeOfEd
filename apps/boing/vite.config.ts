import { execSync } from 'node:child_process'

import { simulatorPlugin } from '@hoe/backend-kit/simulator'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { createSimulatorDispatch } from './src/server/simulator'

function currentCommit(): string {
  if (process.env.BOING_COMMIT) return process.env.BOING_COMMIT
  try {
    return execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim()
  } catch {
    return 'unknown'
  }
}

export default defineConfig({
  define: { __BOING_COMMIT__: JSON.stringify(currentCommit()) },
  plugins: [react(), simulatorPlugin({ createDispatch: createSimulatorDispatch })],
  optimizeDeps: { exclude: ['box2d3-wasm'] },
})
