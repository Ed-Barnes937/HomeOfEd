import { MAP_HEIGHT, MAP_WIDTH, type Planet } from '../game/game.ts'
import type { Disc, Point } from '../game/hitTest.ts'

export interface BoardView {
  scale: number
  left: number
  top: number
  turned: boolean
}

const PORTRAIT_PAD = { side: 24, top: 64, bottom: 96 }

export function fitBoard(width: number, height: number): BoardView {
  const turned = height > width
  if (!turned) {
    const scale = Math.min(width / MAP_WIDTH, height / MAP_HEIGHT)
    return {
      scale,
      left: (width - MAP_WIDTH * scale) / 2,
      top: (height - MAP_HEIGHT * scale) / 2,
      turned,
    }
  }
  const room = {
    width: Math.max(1, width - 2 * PORTRAIT_PAD.side),
    height: Math.max(1, height - PORTRAIT_PAD.top - PORTRAIT_PAD.bottom),
  }
  const scale = Math.min(room.width / MAP_HEIGHT, room.height / MAP_WIDTH)
  return {
    scale,
    left: PORTRAIT_PAD.side + (room.width - MAP_HEIGHT * scale) / 2,
    top: PORTRAIT_PAD.top + (room.height - MAP_WIDTH * scale) / 2,
    turned,
  }
}

export function toScreen(view: BoardView, point: Point): Point {
  if (view.turned) {
    return {
      x: view.left + point.y * view.scale,
      y: view.top + (MAP_WIDTH - point.x) * view.scale,
    }
  }
  return { x: view.left + point.x * view.scale, y: view.top + point.y * view.scale }
}

export function headingOnScreen(view: BoardView, from: Point, to: Point): number {
  const a = toScreen(view, from)
  const b = toScreen(view, to)
  return Math.atan2(b.y - a.y, b.x - a.x)
}

export function screenDiscs(view: BoardView, planets: readonly Planet[]): Disc[] {
  return planets.map((p) => ({ planet: p.id, ...toScreen(view, p), radius: p.radius * view.scale }))
}
