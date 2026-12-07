export type PickMode = 'toggle' | 'count-up'

const PHONE_SHORT_SIDE = 600

export function pickModeFor(width: number, height: number): PickMode {
  return Math.min(width, height) < PHONE_SHORT_SIDE ? 'count-up' : 'toggle'
}
