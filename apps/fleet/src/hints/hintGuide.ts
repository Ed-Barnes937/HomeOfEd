import type { PlanetId } from '../game/game.ts'
import type { PickMode } from '../game/pickMode.ts'
import { hintSteps, type HintsSave, type HintStep } from './hintsSave.ts'

const PICKED_COUNT: Record<PickMode, number> = { toggle: 1, 'count-up': 2 }

export class HintGuide {
  readonly #save: HintsSave
  readonly #modes: readonly PickMode[]

  constructor(save: HintsSave, modes: readonly PickMode[]) {
    this.#save = save
    this.#modes = modes
  }

  observe(mode: PickMode, selected: PlanetId | null, pickCount: number): HintStep | null {
    if (!this.#modes.includes(mode)) return null
    if (selected !== null) this.#finishReached(mode, pickCount)
    const next = hintSteps.find((step) => !this.#save.isDone(mode, step))
    if (next === undefined) return null
    return next !== 'select' && selected === null ? null : next
  }

  sent(mode: PickMode): void {
    for (const step of hintSteps) this.#save.finish(mode, step)
  }

  #finishReached(mode: PickMode, pickCount: number): void {
    this.#save.finish(mode, 'select')
    if (pickCount >= PICKED_COUNT[mode]) this.#save.finish(mode, 'pick')
  }
}
