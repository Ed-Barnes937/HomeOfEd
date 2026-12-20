import type { AppEntry } from '../../appRegistry.ts'
import { fallbackToy } from './FallbackToy.tsx'
import { soonToy } from './SoonToy.tsx'
import type { Toy } from './toy.ts'

export type ToyKind = 'bespoke' | 'fallback' | 'soon'

export function toysByFileName(files: Record<string, Toy>): ReadonlyMap<string, Toy> {
  return new Map(
    Object.entries(files).map(([path, toy]) => [path.replace(/^\.\/toys\/|\.tsx$/g, ''), toy]),
  )
}

export const BESPOKE_TOYS = toysByFileName(
  import.meta.glob<Toy>(['./toys/*.tsx', '!./toys/*.test.tsx'], { eager: true, import: 'toy' }),
)

export function toyFor(
  app: Pick<AppEntry, 'id' | 'href'>,
  bespoke: ReadonlyMap<string, Toy> = BESPOKE_TOYS,
): { toy: Toy; kind: ToyKind } {
  const own = bespoke.get(app.id)
  if (own) return { toy: own, kind: 'bespoke' }
  return app.href === null ? { toy: soonToy, kind: 'soon' } : { toy: fallbackToy, kind: 'fallback' }
}
