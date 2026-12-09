import type { Game, Planet, PlanetId } from '../game/game.ts'
import type { Point } from '../game/hitTest.ts'
import type { PickMode } from '../game/pickMode.ts'
import { toScreen, type BoardView } from '../board/layout.ts'
import type { HintStep } from './hintsSave.ts'

export interface HandPath {
  from: Point
  to: Point
}

export interface HandPose extends Point {
  press: number
}

const SLICE_REACH = 0.7
const REST_OFFSET: Point = { x: 70, y: 80 }
const LOOP_SECONDS = 2
const GLIDE_END = 0.35
const PRESS_IN = 0.4
const PRESS_OUT = 0.55
const RETREAT_START = 0.75

export function handPath(
  step: HintStep,
  mode: PickMode,
  game: Game,
  selected: PlanetId | null,
  view: BoardView,
): HandPath {
  const planet = selected === null ? strongestOfYours(game) : game.planet(selected)
  const centre = toScreen(view, planet)
  const rest = { x: centre.x + REST_OFFSET.x, y: centre.y + REST_OFFSET.y }
  if (step === 'select') return { from: rest, to: centre }
  if (step === 'pick') {
    return { from: rest, to: mode === 'toggle' ? firstSlice(game, planet, view, centre) : centre }
  }
  return { from: centre, to: toScreen(view, nearestNotYours(game, planet)) }
}

export function handPose(path: HandPath, seconds: number, reducedMotion: boolean): HandPose {
  if (reducedMotion) return { ...path.to, press: 0 }
  const phase = (seconds % LOOP_SECONDS) / LOOP_SECONDS
  const along =
    phase < GLIDE_END
      ? ease(phase / GLIDE_END)
      : phase < RETREAT_START
        ? 1
        : 1 - ease((phase - RETREAT_START) / (1 - RETREAT_START))
  return {
    x: path.from.x + (path.to.x - path.from.x) * along,
    y: path.from.y + (path.to.y - path.from.y) * along,
    press: phase >= PRESS_IN && phase <= PRESS_OUT ? 1 : 0,
  }
}

function ease(t: number): number {
  return t * t * (3 - 2 * t)
}

function strongestOfYours(game: Game): Planet {
  const yours = game.planets.filter((p) => p.owner === 'you')
  return yours.reduce((best, p) => (p.ships > best.ships ? p : best), yours[0]!)
}

function nearestNotYours(game: Game, from: Planet): Planet {
  const others = game.planets.filter((p) => p.owner !== 'you')
  return others.reduce(
    (best, p) =>
      Math.hypot(p.x - from.x, p.y - from.y) < Math.hypot(best.x - from.x, best.y - from.y)
        ? p
        : best,
    others[0]!,
  )
}

function firstSlice(game: Game, planet: Planet, view: BoardView, centre: Point): Point {
  const angle = -Math.PI / 2 + Math.PI / game.cut
  const reach = planet.radius * view.scale * SLICE_REACH
  return { x: centre.x + Math.cos(angle) * reach, y: centre.y + Math.sin(angle) * reach }
}
