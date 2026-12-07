import type { Cut, ReadoutForm } from './game.ts'

export const REFUSAL_SECONDS = 0.4

export interface ReadoutText {
  ships: number
  fraction: { numerator: number; denominator: number } | null
  percent: number | null
}

export function readoutText(
  form: ReadoutForm,
  cut: Cut,
  slices: number,
  ships: number,
): ReadoutText {
  if (form === 'ships') return { ships, fraction: null, percent: null }
  const fraction = { numerator: slices, denominator: cut }
  return {
    ships,
    fraction,
    percent: form === 'percent' ? Math.round((slices / cut) * 100) : null,
  }
}

export function refusalProgress(startedAtMs: number | null, nowMs: number): number | null {
  if (startedAtMs === null) return null
  const progress = (nowMs - startedAtMs) / (REFUSAL_SECONDS * 1000)
  return progress > 1 ? null : Math.max(0, progress)
}
