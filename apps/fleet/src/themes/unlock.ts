export type UnlockRule =
  | { readonly kind: 'start' }
  | { readonly kind: 'level'; readonly level: number }
  | { readonly kind: 'challenge' }

export interface PlayerProgress {
  readonly finished: ReadonlySet<number>
  readonly challengeMet: boolean
}

export function isUnlocked(rule: UnlockRule, progress: PlayerProgress): boolean {
  switch (rule.kind) {
    case 'start':
      return true
    case 'level':
      return progress.finished.has(rule.level)
    case 'challenge':
      return progress.challengeMet
  }
}
