import { type Snapshot } from '../engine/index.ts'
import { Renderer } from './renderer.ts'
import { type ColourName, type SidePair } from './sideColours.ts'
import { type View, WHOLE_ARENA } from './view.ts'

export type SideColours = readonly string[]

export interface BakedTheme {
  draw(renderer: Renderer, snapshot: Snapshot, view: View): void
  release(renderer: Renderer): void
}

export type TrayIcons = ReadonlyMap<string, string>

export interface Theme {
  readonly name: string
  readonly colours: Readonly<Record<ColourName, string>>
  bake(renderer: Renderer, sides: SideColours): BakedTheme
  trayIcons(sides: SideColours): TrayIcons
}

export function sidesIn(theme: Theme, pair: SidePair): SideColours {
  return pair.map((colour) => theme.colours[colour])
}

export interface Stage {
  draw(snapshot: Snapshot): void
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
    draw(snapshot) {
      renderer.begin(view)
      baked.draw(renderer, snapshot, view)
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
