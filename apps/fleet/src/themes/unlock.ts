import type { ToughProgress } from '../journey/journey.ts'

export type UnlockRule =
  | { readonly kind: 'start' }
  | { readonly kind: 'level'; readonly level: number }
  | { readonly kind: 'challenge' }
  | { readonly kind: 'tough' }

export interface PlayerProgress {
  readonly finished: ReadonlySet<number>
  readonly challengeMet: boolean
  readonly tough: ToughProgress
}

export function isUnlocked(rule: UnlockRule, progress: PlayerProgress): boolean {
  switch (rule.kind) {
    case 'start':
      return true
    case 'level':
      return progress.finished.has(rule.level)
    case 'challenge':
      return progress.challengeMet
    case 'tough': {
      const { levels, finished } = progress.tough
      return levels.size > 0 && [...levels].every((level) => finished.has(level))
    }
  }
}
