export interface HintFor {
  phone: boolean
  marbles: boolean
  sand: boolean
}

export function hintText({ phone, marbles, sand }: HintFor): string {
  const gestures = [
    ...(marbles ? [phone ? 'tap for a marble' : 'tap empty space for a marble'] : []),
    ...(sand ? ['drag for sand'] : []),
  ].join(', ')
  if (phone) return gestures || 'poke anything'
  return gestures ? `poke anything - ${gestures}` : 'poke anything'
}
