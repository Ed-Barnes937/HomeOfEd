const SMALLEST = 28
const STEP = 2

export function largestNameSize({ width, height }: { width: number; height: number }): number {
  if (width < 900) return 54
  return height < 720 ? 84 : 108
}

export function fittedNameSize(largest: number, fits: (size: number) => boolean): number {
  let size = largest
  while (size > SMALLEST && !fits(size)) size -= STEP
  return size
}
