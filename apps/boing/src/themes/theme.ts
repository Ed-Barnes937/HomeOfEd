import { type MomentKind, type PartView, type Snapshot } from '../engine/index.ts'
import { type ModeName } from '../modes/index.ts'
import { type SoundSet } from '../sound/index.ts'
import { type PixelGrid, Renderer } from './renderer.ts'
import { type ColourName, type SidePair } from './sideColours.ts'
import { type View, WHOLE_ARENA } from './view.ts'

export type SideColours = readonly string[]

export interface Ghost {
  readonly part: PartView
  readonly refused: boolean
}

export interface BakedTheme {
  draw(renderer: Renderer, snapshot: Snapshot, view: View, ghost: Ghost | null): void
  release(renderer: Renderer): void
}

export type TrayIcons = ReadonlyMap<string, string>

export type PaintPicture = (snapshot: Snapshot) => string

export const DAMAGE_STAGES = ['whole', 'cracked', 'nearlyGone'] as const

export type DamageStage = (typeof DAMAGE_STAGES)[number]

export function damageStageOf(part: PartView): DamageStage {
  const damage = part.damage ?? 0
  if (damage <= 0) return 'whole'
  return damage * 2 < (part.health ?? 1) ? 'cracked' : 'nearlyGone'
}

export type EffectEntry = 'nothing' | 'flight' | 'crown'

export type ModeLayer = 'empty'

export type Motion = 'smooth' | 'stepped'

export interface FurnitureStyle {
  readonly page: string
  readonly face: string
  readonly ink: string
  readonly shelf: string
  readonly outline: string
  readonly corner: string
  readonly lift: string
  readonly iconPlate: string
}

export interface Theme {
  readonly name: string
  readonly weight: number
  readonly colours: Readonly<Record<ColourName, string>>
  readonly sounds: SoundSet
  readonly effects: Readonly<Record<MomentKind, EffectEntry>>
  readonly modeLayers: Readonly<Record<ModeName, ModeLayer>>
  readonly furniture: FurnitureStyle
  readonly motion: Motion
  readonly pixelGrid: PixelGrid | null
  bake(renderer: Renderer, sides: SideColours): BakedTheme
  trayIcons(sides: SideColours): TrayIcons
  pictures(sides: SideColours): PaintPicture
}

export function sidesIn(theme: Theme, pair: SidePair): SideColours {
  return pair.map((colour) => theme.colours[colour])
}

export interface Stage {
  draw(snapshot: Snapshot, ghost?: Ghost | null): void
  rebake(theme: Theme, sides: SideColours): void
  destroy(): void
}

export function createStage(
  canvas: HTMLCanvasElement,
  theme: Theme,
  sides: SideColours,
  view: View = WHOLE_ARENA,
): Stage {
  const renderer = Renderer.create(canvas)
  let bakedFor = { theme, sides }
  renderer.useGrid(theme.pixelGrid)
  let baked = theme.bake(renderer, sides)
  return {
    draw(snapshot, ghost = null) {
      renderer.begin(view)
      baked.draw(renderer, snapshot, view, ghost)
    },
    rebake(theme, sides) {
      if (theme === bakedFor.theme && sides === bakedFor.sides) return
      baked.release(renderer)
      bakedFor = { theme, sides }
      renderer.useGrid(theme.pixelGrid)
      baked = theme.bake(renderer, sides)
    },
    destroy() {
      baked.release(renderer)
      renderer.destroy()
    },
  }
}
