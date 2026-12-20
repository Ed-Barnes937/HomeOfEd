export interface ScreenBox {
  readonly left: number
  readonly top: number
  readonly right: number
  readonly bottom: number
}

export interface BubbleInput {
  readonly arena: { readonly width: number; readonly height: number }
  readonly button: ScreenBox
  readonly buttons: readonly ScreenBox[]
  readonly avoid: readonly ScreenBox[]
  readonly size: { readonly width: number; readonly height: number }
  readonly gap: number
}

export interface BubbleSpot {
  readonly left: number
  readonly top: number
}

const DIRECTIONS = 16
const FURTHEST_STEP = 6
const ROUNDING = 0.5

export function bubbleSpot(input: BubbleInput): BubbleSpot {
  const { arena, button, buttons, avoid, size, gap } = input
  const candidates = candidatesAround(input)
  const inside = (box: ScreenBox) =>
    box.left >= gap &&
    box.top >= gap &&
    box.right <= arena.width - gap &&
    box.bottom <= arena.height - gap
  const clearOf = (box: ScreenBox, others: readonly ScreenBox[]) =>
    others.every((other) => !overlaps(box, grown(other, gap - ROUNDING)))
  const best =
    candidates.find((box) => inside(box) && clearOf(box, buttons) && clearOf(box, avoid)) ??
    candidates.find((box) => inside(box) && clearOf(box, buttons))
  if (best) return { left: best.left, top: best.top }
  const centreX = (button.left + button.right) / 2
  return {
    left: clamp(centreX - size.width / 2, gap, arena.width - gap - size.width),
    top: clamp(button.top - gap - size.height, gap, arena.height - gap - size.height),
  }
}

function candidatesAround({ button, size, gap }: BubbleInput): ScreenBox[] {
  const centreX = (button.left + button.right) / 2
  const centreY = (button.top + button.bottom) / 2
  const reachX = (button.right - button.left + size.width) / 2 + gap
  const reachY = (button.bottom - button.top + size.height) / 2 + gap
  const step = button.bottom - button.top
  const directions = Array.from({ length: DIRECTIONS }, (_, i) => {
    const angle = (i / DIRECTIONS) * 2 * Math.PI
    return { x: Math.sin(angle), y: -Math.cos(angle) }
  }).sort((a, b) => a.y - b.y || Math.abs(a.x) - Math.abs(b.x))
  const boxes: ScreenBox[] = []
  for (let out = 0; out <= FURTHEST_STEP; out++) {
    for (const way of directions) {
      const touching = Math.min(
        Math.abs(way.x) > 1e-9 ? reachX / Math.abs(way.x) : Infinity,
        Math.abs(way.y) > 1e-9 ? reachY / Math.abs(way.y) : Infinity,
      )
      const reach = touching + out * step
      const x = centreX + way.x * reach
      const y = centreY + way.y * reach
      boxes.push({
        left: x - size.width / 2,
        top: y - size.height / 2,
        right: x + size.width / 2,
        bottom: y + size.height / 2,
      })
    }
  }
  return boxes
}

function grown(box: ScreenBox, by: number): ScreenBox {
  return { left: box.left - by, top: box.top - by, right: box.right + by, bottom: box.bottom + by }
}

function overlaps(a: ScreenBox, b: ScreenBox): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
}

function clamp(value: number, low: number, high: number): number {
  return Math.min(Math.max(value, low), high)
}
