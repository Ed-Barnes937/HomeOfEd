import type { GameEvent } from '../game/game.ts'
import type { SoundName, SoundRecipe, Theme } from '../themes/theme.ts'

export interface SoundDriver {
  unlock(): void
  play(name: SoundName, recipe: SoundRecipe): void
}

export interface Sound {
  unlock(): void
  play(name: SoundName): void
  setMuted(muted: boolean): void
  setTheme(theme: Theme): void
}

export function createSound(driver: SoundDriver, initial: Theme, muted: boolean): Sound {
  let theme = initial
  let unlocked = false
  return {
    unlock() {
      unlocked = true
      driver.unlock()
    },
    play(name) {
      if (unlocked && !muted) driver.play(name, theme.sounds[name])
    },
    setMuted(next) {
      muted = next
    },
    setTheme(next) {
      theme = next
    },
  }
}

export function soundFor({ kind, owner }: GameEvent): SoundName | null {
  if (kind === 'capture') return 'capture'
  return owner === 'you' ? kind : null
}
