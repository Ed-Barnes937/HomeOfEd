import type { GameEvent } from '../game/game.ts'
import type { SoundName, SoundRecipe, Theme } from '../themes/theme.ts'

/** The audio seam: production plays through Web Audio, tests swap in a fake that records. */
export interface SoundDriver {
  /** Called once, inside the first tap, so the browser lets sound start. */
  unlock(): void
  play(name: SoundName, recipe: SoundRecipe): void
}

export interface Sound {
  unlock(): void
  play(name: SoundName): void
  setMuted(muted: boolean): void
}

export function createSound(driver: SoundDriver, theme: Theme, muted: boolean): Sound {
  let unlocked = false
  return {
    unlock() {
      if (unlocked) return
      unlocked = true
      driver.unlock()
    },
    play(name) {
      if (unlocked && !muted) driver.play(name, theme.sounds[name])
    },
    setMuted(next) {
      muted = next
    },
  }
}

export function soundFor({ kind, owner }: GameEvent): SoundName | null {
  if (kind === 'capture') return 'capture'
  return owner === 'you' ? kind : null
}
