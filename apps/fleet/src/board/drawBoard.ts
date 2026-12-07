import type { Game } from '../game/game.ts'
import { SELECTED_SCALE } from '../game/hitTest.ts'
import type { PickController } from '../game/pickController.ts'
import type { Theme } from '../themes/theme.ts'
import { headingOnScreen, screenDiscs, toScreen, type BoardView } from './layout.ts'

const READOUT_GAP = 22
const READOUT_ROOM = 130

export function readoutOf(picker: PickController): { ships: number } | null {
  if (picker.selected === null || picker.pick.length === 0) return null
  return { ships: picker.pickValue }
}

export function drawnPlanets(view: BoardView, game: Game, selected: number | null) {
  const planets = game.planets
  return screenDiscs(view, planets).map((disc, i) => ({
    id: disc.planet,
    owner: planets[i]!.owner,
    ships: planets[i]!.ships,
    x: disc.x,
    y: disc.y,
    radius: disc.planet === selected ? disc.radius * SELECTED_SCALE : disc.radius,
  }))
}

export function drawBoard(
  ctx: CanvasRenderingContext2D,
  theme: Theme,
  view: BoardView,
  size: { width: number; height: number },
  game: Game,
  picker: PickController,
): void {
  const unit = view.scale
  theme.drawBackground(ctx, size.width, size.height)
  const planets = drawnPlanets(view, game, picker.selected)
  for (const p of planets) if (p.id !== picker.selected) theme.drawPlanet(ctx, p, unit)
  for (const f of game.fleets) {
    const from = game.planet(f.from)
    const to = game.planet(f.to)
    theme.drawFleet(
      ctx,
      {
        ...toScreen(view, f),
        heading: headingOnScreen(view, from, to),
        owner: f.owner,
        ships: f.ships,
      },
      unit,
    )
  }
  const selected = planets.find((p) => p.id === picker.selected)
  if (!selected) return
  theme.drawSelectedPlanet(ctx, { ...selected, cut: game.cut, pick: picker.pick }, unit)
  const readout = readoutOf(picker)
  if (!readout) return
  const reach = selected.radius + READOUT_GAP * Math.max(0.7, unit)
  const side =
    selected.x + reach + READOUT_ROOM * Math.max(0.7, unit) > size.width ? 'left' : 'right'
  theme.drawReadout(
    ctx,
    {
      x: side === 'right' ? selected.x + reach : selected.x - reach,
      y: selected.y,
      side,
      ...readout,
    },
    unit,
  )
}
