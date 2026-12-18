export const COLOUR_NAMES = [
  'orange',
  'yellow',
  'green',
  'teal',
  'blue',
  'purple',
  'pink',
  'red',
] as const

export type ColourName = (typeof COLOUR_NAMES)[number]

export type SidePair = readonly [ColourName, ColourName]

export const FIRST_OPEN_PAIR: SidePair = ['orange', 'teal']

export function canTake(colour: ColourName, other: ColourName): boolean {
  const apart = Math.abs(COLOUR_NAMES.indexOf(colour) - COLOUR_NAMES.indexOf(other))
  return Math.min(apart, COLOUR_NAMES.length - apart) > 1
}

export function allowedPairs(): SidePair[] {
  return COLOUR_NAMES.flatMap((left, at) =>
    COLOUR_NAMES.slice(at + 1)
      .filter((right) => canTake(left, right))
      .map((right): SidePair => [left, right]),
  )
}

function isColourName(value: unknown): value is ColourName {
  return (COLOUR_NAMES as readonly unknown[]).includes(value)
}

export function sidePairOf(stored: unknown): SidePair {
  if (!Array.isArray(stored) || stored.length !== 2) return FIRST_OPEN_PAIR
  const [left, right] = stored as unknown[]
  if (!isColourName(left) || !isColourName(right) || !canTake(left, right)) return FIRST_OPEN_PAIR
  return [left, right]
}
