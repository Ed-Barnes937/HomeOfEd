import type { SoundName, SoundRecipe } from '../themes/theme.ts'
import type { SoundDriver } from './sound.ts'

export class FakeSoundDriver implements SoundDriver {
  unlocks = 0
  readonly played: { name: SoundName; recipe: SoundRecipe }[] = []

  unlock(): void {
    this.unlocks += 1
  }

  play(name: SoundName, recipe: SoundRecipe): void {
    this.played.push({ name, recipe })
  }
}
