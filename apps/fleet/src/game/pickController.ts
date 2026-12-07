import type { Game, PlanetId } from './game.ts'

export type Tap = { kind: 'planet'; planet: PlanetId; slice?: number } | { kind: 'space' }

export type TapResult =
  'selected' | 'toggled' | 'sent' | 'refused' | 'switched' | 'deselected' | 'ignored'

export class PickController {
  readonly #game: Game
  #selected: PlanetId | null = null
  #pick = new Set<number>()

  constructor(game: Game) {
    this.#game = game
  }

  get selected(): PlanetId | null {
    this.#dropLostSelection()
    return this.#over ? null : this.#selected
  }

  get pick(): number[] {
    this.#dropLostSelection()
    return this.#over ? [] : [...this.#pick].sort((a, b) => a - b)
  }

  get pickValue(): number {
    const selected = this.selected
    if (selected === null) return 0
    return this.#game.pickValue(selected, this.#pick.size)
  }

  get #over(): boolean {
    return this.#game.outcome !== 'playing'
  }

  #dropLostSelection(): void {
    if (this.#selected !== null && this.#game.planet(this.#selected).owner !== 'you') {
      this.#selected = null
      this.#pick = new Set()
    }
  }

  tap(tap: Tap): TapResult {
    this.#dropLostSelection()
    if (tap.kind === 'space') return this.#deselect()
    const yours = this.#game.planet(tap.planet).owner === 'you'
    if (this.#selected === null) return yours ? this.#select(tap.planet, 'selected') : 'ignored'
    if (tap.planet === this.#selected) return this.#toggle(tap.slice)
    if (this.#pick.size > 0) return this.#send(this.#selected, tap.planet)
    return yours ? this.#select(tap.planet, 'switched') : 'ignored'
  }

  #select(planet: PlanetId, result: 'selected' | 'switched'): TapResult {
    this.#selected = planet
    this.#pick = new Set()
    return result
  }

  #deselect(): TapResult {
    if (this.#selected === null) return 'ignored'
    this.#selected = null
    this.#pick = new Set()
    return 'deselected'
  }

  #toggle(slice: number | undefined): TapResult {
    if (slice === undefined) return 'ignored'
    if (this.#pick.has(slice)) this.#pick.delete(slice)
    else this.#pick.add(slice)
    return 'toggled'
  }

  #send(from: PlanetId, to: PlanetId): TapResult {
    const result = this.#game.send(from, to, this.#pick.size)
    if (result === 'sent') this.#pick = new Set()
    return result
  }
}
