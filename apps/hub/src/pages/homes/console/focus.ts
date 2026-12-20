const WHEEL_STEP = 20
const WHEEL_QUIET_MS = 160

interface WheelState {
  travel: number
  held: boolean
  lastAt: number
}

export interface ConsoleFocus {
  index: number
  count: number
  wheel: WheelState
}

export type FocusMove =
  | { type: 'step'; by: -1 | 1 }
  | { type: 'jump'; to: number }
  | { type: 'wheel'; dx: number; dy: number; at: number }

export function initialFocus(count: number): ConsoleFocus {
  return { index: 0, count, wheel: { travel: 0, held: false, lastAt: -Infinity } }
}

export function moveFocus(state: ConsoleFocus, move: FocusMove): ConsoleFocus {
  switch (move.type) {
    case 'step':
      return focusOn(state, state.index + move.by)
    case 'jump':
      return focusOn(state, move.to)
    case 'wheel':
      return turnWheel(state, move)
  }
}

function focusOn(state: ConsoleFocus, index: number): ConsoleFocus {
  const clamped = Math.max(0, Math.min(state.count - 1, index))
  return clamped === state.index ? state : { ...state, index: clamped }
}

function turnWheel(
  state: ConsoleFocus,
  { dx, dy, at }: Extract<FocusMove, { type: 'wheel' }>,
): ConsoleFocus {
  const quiet = at - state.wheel.lastAt > WHEEL_QUIET_MS
  if (state.wheel.held && !quiet) return { ...state, wheel: { ...state.wheel, lastAt: at } }
  const travel = state.wheel.travel + (Math.abs(dy) > Math.abs(dx) ? dy : dx)
  if (Math.abs(travel) <= WHEEL_STEP) {
    return { ...state, wheel: { travel, held: false, lastAt: at } }
  }
  const stepped = focusOn(state, state.index + Math.sign(travel))
  return { ...stepped, wheel: { travel: 0, held: true, lastAt: at } }
}
