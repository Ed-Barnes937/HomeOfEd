import { type PartView, type Snapshot } from '../engine/index.ts'
import { type SoundSet } from '../sound/index.ts'
import { Renderer } from './renderer.ts'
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

export interface Theme {
  readonly name: string
  readonly colours: Readonly<Record<ColourName, string>>
  readonly sounds: SoundSet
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
      baked = theme.bake(renderer, sides)
    },
    destroy() {
      baked.release(renderer)
      renderer.destroy()
    },
  }
}
