import { MAP_HEIGHT, MAP_WIDTH, type Planet } from '../game/game.ts'
import type { Disc, Point } from '../game/hitTest.ts'

export interface BoardView {
  scale: number
  left: number
  top: number
}

export function fitBoard(width: number, height: number): BoardView {
  const scale = Math.min(width / MAP_WIDTH, height / MAP_HEIGHT)
  return {
    scale,
    left: (width - MAP_WIDTH * scale) / 2,
    top: (height - MAP_HEIGHT * scale) / 2,
  }
}

export function toScreen(view: BoardView, point: Point): Point {
  return { x: view.left + point.x * view.scale, y: view.top + point.y * view.scale }
}

export function screenDiscs(view: BoardView, planets: readonly Planet[]): Disc[] {
  return planets.map((p) => ({ planet: p.id, ...toScreen(view, p), radius: p.radius * view.scale }))
}
