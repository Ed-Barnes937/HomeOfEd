import { createServer } from 'vite'

export async function startPageServer(): Promise<{ origin: string; close: () => Promise<void> }> {
  const server = await createServer({
    configFile: false,
    root: process.cwd(),
    server: { port: 0 },
    optimizeDeps: { exclude: ['box2d3-wasm'] },
    logLevel: 'warn',
  })
  await server.listen()
  return {
    origin: server.resolvedUrls!.local[0]!.replace(/\/$/, ''),
    close: () => server.close(),
  }
}
