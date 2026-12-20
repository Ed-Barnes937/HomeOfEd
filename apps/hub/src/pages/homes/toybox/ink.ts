export const INK = '#3a2e27'

export function stroke(width = 2) {
  return {
    stroke: INK,
    strokeWidth: width,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
  } as const
}
