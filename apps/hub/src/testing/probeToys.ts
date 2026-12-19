import type { AppEntry } from '../pages/appRegistry.ts'
import type { Toy } from '../pages/homes/sandbox/toy.ts'

export const PROBE_LOG_KEY = '__sandboxProbeLog'

export interface ProbeEntry {
  app: string
  event: string
  x: number
  y: number
  down: boolean
  pokes: number
  occupied?: boolean
  grains?: number
}

const HALF = 16

const record = (entry: ProbeEntry): void => {
  const scope = globalThis as unknown as Record<string, ProbeEntry[] | undefined>
  ;(scope[PROBE_LOG_KEY] ??= []).push(entry)
}

const probeToy = (
  role: 'pours' | 'reads' | 'countsSand' | 'wantsTheCorner' | 'wantsTheTopLeft',
): Toy => ({
  create({ app, slot, world }) {
    let at = slot
    let pokes = 0
    let watched: { x: number; y: number } | null = null
    let seen: boolean | undefined
    let grainsSeen: number | undefined
    const log = (event: string, x: number, y: number, extra: Partial<ProbeEntry> = {}): void =>
      record({ app: app.id, event, x, y, down: world.pointer.down, pokes, ...extra })
    log('create', slot.x, slot.y)

    return {
      step() {},
      draw(ctx, palette) {
        ctx.fillStyle = palette.accent
        ctx.fillRect(at.x - HALF, at.y - HALF, HALF * 2, HALF * 2)
        if (role === 'countsSand') {
          const grains = world.sand.reduce((sum, cell) => sum + (cell > 0 ? 1 : 0), 0)
          if (grains !== grainsSeen) log('sand', at.x, at.y, { grains })
          grainsSeen = grains
        }
        if (!watched) return
        const occupied = world.occupied(watched.x, watched.y)
        if (occupied === seen) return
        seen = occupied
        log('read', watched.x, watched.y, { occupied })
      },
      hits: (x, y) => Math.abs(x - at.x) < HALF && Math.abs(y - at.y) < HALF,
      poke(x, y) {
        pokes += 1
        log('poke', x, y)
      },
      pokeEmpty(x, y) {
        if (role === 'pours') world.sand[world.cellAt(x, y)] = 1
        else watched = { x, y }
        log('pokeEmpty', x, y)
      },
      pointerDown: (x, y) => log('pointerDown', x, y),
      pointerMove: (x, y) => log('pointerMove', x, y),
      pointerUp: (x, y) => log('pointerUp', x, y),
      resize(next) {
        at = next
        log('resize', next.x, next.y)
      },
      label: () => {
        if (role === 'wantsTheCorner') return { x: world.width - 48, y: 36, side: 'below' }
        if (role === 'wantsTheTopLeft') return { x: 110, y: 30, side: 'below' }
        return { x: at.x, y: at.y + HALF + 8, side: 'below' }
      },
    }
  },
})

const withoutResize = (toy: Toy): Toy => ({
  create(setup) {
    const instance = toy.create(setup)
    delete instance.resize
    return instance
  },
})

const probeApp = (id: string, name: string): AppEntry => ({
  id,
  name,
  status: 'LIVE',
  kind: 'idle',
  href: `https://${id}.example.test`,
  blurb: '',
})

export const POURING_PROBE = probeApp('probe-pours', 'Pouring probe')
export const READING_PROBE = probeApp('probe-reads', 'Reading probe')

export const CORNER_PROBE = probeApp('probe-corner', 'Corner probe')
export const TOP_LEFT_PROBE = probeApp('probe-top-left', 'Top left probe')
export const FIXED_PROBE = probeApp('probe-fixed', 'Fixed probe')
export const SAND_PROBE = probeApp('probe-sand', 'Sand probe')

export const PROBE_TOYS: ReadonlyMap<string, Toy> = new Map([
  [POURING_PROBE.id, probeToy('pours')],
  [READING_PROBE.id, probeToy('reads')],
  [CORNER_PROBE.id, probeToy('wantsTheCorner')],
  [TOP_LEFT_PROBE.id, probeToy('wantsTheTopLeft')],
  [FIXED_PROBE.id, withoutResize(probeToy('reads'))],
  [SAND_PROBE.id, probeToy('countsSand')],
])
