import { type PartView, type Snapshot } from '../engine/index.ts'
import { type View } from './view.ts'

export const PICKER_VIEW: View = { x: 0, y: 0, width: 15, height: 9 }

function part(id: number, kind: string, side: number, x: number, y: number): PartView {
  return { id, kind, side, x, y, angle: 0, size: 0, setting: {} }
}

export const PICKER_SCENE: Snapshot = {
  step: 1,
  pools: [6, 0],
  queued: [],
  parts: [part(1, 'cannon', 0, 3.4, 5.4), part(2, 'core', 1, 11.4, 4.4)],
  marbles: [
    { id: 1, side: 0, value: 2, dropper: 0, x: 1.8, y: 2 },
    { id: 2, side: 0, value: 8, dropper: 0, x: 4.2, y: 2.4 },
    { id: 3, side: 1, value: 1, dropper: 0, x: 9.6, y: 7.6 },
    { id: 4, side: 1, value: 4, dropper: 0, x: 12.6, y: 7.2 },
  ],
  cannons: [{ id: 1, side: 0, angle: -0.3 }],
  shots: [{ id: 1, side: 0, cannon: 1, value: 4, x: 7.6, y: 3.6 }],
}
