import type { Game, PlanetId } from './game.ts'
import type { PickMode } from './pickMode.ts'

export type Tap = { kind: 'planet'; planet: PlanetId; slice?: number } | { kind: 'space' }

export type PickShortcut = 'all' | 'half'

export type TapResult =
  'selected' | 'toggled' | 'sent' | 'refused' | 'switched' | 'deselected' | 'ignored'

export class PickController {
  readonly #game: Game
  #selected: PlanetId | null = null
  #pick = new Set<number>()

  #mode: PickMode

  constructor(game: Game, mode: PickMode = 'toggle') {
    this.#game = game
    this.#mode = mode
  }

  get mode(): PickMode {
    return this.#mode
  }

  setMode(mode: PickMode): void {
    if (mode === this.#mode) return
    this.#mode = mode
    this.#pick = new Set()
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

  tap(tap: Tap, shortcut?: PickShortcut): TapResult {
    this.#dropLostSelection()
    if (tap.kind === 'space') return this.#deselect()
    const yours = this.#game.planet(tap.planet).owner === 'you'
    if (yours && shortcut) return this.#pickShortcut(tap.planet, shortcut)
    if (this.#selected === null) return yours ? this.#select(tap.planet, 'selected') : 'ignored'
    if (tap.planet === this.#selected)
      return this.#mode === 'count-up' ? this.#countUp() : this.#toggle(tap.slice)
    if (this.#pick.size > 0) return this.#send(this.#selected, tap.planet)
    return yours ? this.#select(tap.planet, 'switched') : 'ignored'
  }

  #select(planet: PlanetId, result: 'selected' | 'switched'): TapResult {
    this.#selected = planet
    this.#pick = new Set(this.#mode === 'count-up' ? [0] : [])
    return result
  }

  #pickShortcut(planet: PlanetId, shortcut: PickShortcut): TapResult {
    const before = this.#selected
    this.#selected = planet
    const { cut } = this.#game
    this.#pick = firstSlices(shortcut === 'all' ? cut : Math.ceil(cut / 2))
    if (before === planet) return 'toggled'
    return before === null ? 'selected' : 'switched'
  }

  #deselect(): TapResult {
    if (this.#selected === null) return 'ignored'
    this.#selected = null
    this.#pick = new Set()
    return 'deselected'
  }

  #countUp(): TapResult {
    const next = this.#pick.size + 1
    this.#pick = firstSlices(next > this.#game.cut ? 0 : next)
    return 'toggled'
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

function firstSlices(count: number): Set<number> {
  return new Set(Array.from({ length: count }, (_, i) => i))
}
