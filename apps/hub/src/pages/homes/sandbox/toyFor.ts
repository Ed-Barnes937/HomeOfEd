import type { AppEntry } from '../../appRegistry.ts'
import { fallbackToy } from './fallbackToy.ts'
import { soonToy } from './soonToy.ts'
import type { Toy } from './toy.ts'

export type ToyKind = 'bespoke' | 'fallback' | 'soon'

const TOY_FILES = import.meta.glob<Toy>(['./toys/*.ts', '!./toys/*.test.ts'], {
  eager: true,
  import: 'toy',
})

export const BESPOKE_TOYS: ReadonlyMap<string, Toy> = new Map(
  Object.entries(TOY_FILES).map(([path, toy]) => [path.replace(/^\.\/toys\/|\.ts$/g, ''), toy]),
)

export function toyFor(
  app: Pick<AppEntry, 'id' | 'href'>,
  bespoke: ReadonlyMap<string, Toy> = BESPOKE_TOYS,
): { toy: Toy; kind: ToyKind } {
  const own = bespoke.get(app.id)
  if (own) return { toy: own, kind: 'bespoke' }
  return app.href === null ? { toy: soonToy, kind: 'soon' } : { toy: fallbackToy, kind: 'fallback' }
}
