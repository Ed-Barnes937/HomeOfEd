import { type Snapshot } from '../engine/index.ts'
import { Renderer } from './renderer.ts'
import { type View, WHOLE_ARENA } from './view.ts'

export type SideColours = readonly string[]

export interface BakedTheme {
  draw(renderer: Renderer, snapshot: Snapshot, view: View): void
  release(renderer: Renderer): void
}

export type TrayIcons = ReadonlyMap<string, string>

export type PaintPicture = (snapshot: Snapshot) => string

export interface Theme {
  readonly name: string
  bake(renderer: Renderer, sides: SideColours): BakedTheme
  trayIcons(sides: SideColours): TrayIcons
  pictures(sides: SideColours): PaintPicture
}

export const FIRST_OPEN_SIDES: SideColours = ['#f28c28', '#1fa99c']

export interface Stage {
  draw(snapshot: Snapshot): void
  destroy(): void
}

export function createStage(canvas: HTMLCanvasElement, theme: Theme, sides: SideColours): Stage {
  const renderer = Renderer.create(canvas)
  const baked = theme.bake(renderer, sides)
  return {
    draw(snapshot) {
      renderer.begin(WHOLE_ARENA)
      baked.draw(renderer, snapshot, WHOLE_ARENA)
    },
    destroy() {
      baked.release(renderer)
      renderer.destroy()
    },
  }
}
