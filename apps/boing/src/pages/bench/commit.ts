declare const __BOING_COMMIT__: string | undefined

export const BENCH_COMMIT = typeof __BOING_COMMIT__ === 'string' ? __BOING_COMMIT__ : 'unknown'
