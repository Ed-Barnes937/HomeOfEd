import type { Slot } from './toy.ts'
import type { WordmarkLayout } from './wordmark.ts'

export interface StageGeometry {
  width: number
  height: number
  wordmark: WordmarkLayout
}

export const floorBand = (phone: boolean): number => (phone ? 56 : 64)

export const wotdRoom = (phone: boolean): number => (phone ? 240 : 300)

type SlotTable = Record<string, Slot>

const desktopSlots = ({ width: W, height: H, wordmark }: StageGeometry): SlotTable => {
  const { fontSize: fs, segments } = wordmark
  const home = segments[0]!
  const ed = segments.at(-1)!
  const floorY = H - floorBand(false)
  return {
    boids: { x: W * 0.5, y: H * 0.14, size: 160 },
    fridge: { x: W * 0.64, y: H * 0.17, size: 140 },
    wotd: { x: W / 2, y: wordmark.lastBaseline + fs * 0.36, size: wotdRoom(false) },
    espy: { x: W * 0.075, y: H * 0.56, size: 80 },
    karesansui: { x: W * 0.87, y: floorY - Math.min(110, H * 0.15), size: 148 },
    boop: { x: W * 0.5, y: floorY + floorBand(false) / 2, size: 48 },
    silt: { x: home.x + home.width * 0.63, y: 76, size: 48 },
    armoury: { x: ed.x + ed.width - fs * 0.1, y: ed.baseline - fs * 0.62 - 45, size: 90 },
    fleet: { x: W * 0.13, y: H * 0.25, size: 130 },
    boing: { x: 44, y: floorY - 18, size: 70 },
    heig: { x: W * 0.935, y: H * 0.4, size: 56 },
  }
}

const phoneSlots = ({ width: W, height: H, wordmark }: StageGeometry): SlotTable => {
  const { fontSize: fs, segments } = wordmark
  const home = segments[0]!
  const floorY = H - floorBand(true)
  return {
    boids: { x: W * 0.44, y: H * 0.215, size: 120 },
    fridge: { x: W * 0.27, y: H * 0.67, size: 110 },
    wotd: { x: W / 2, y: wordmark.lastBaseline + fs * 0.42, size: wotdRoom(true) },
    espy: { x: W * 0.27, y: H * 0.785, size: 60 },
    karesansui: { x: W * 0.81, y: H * 0.69, size: 80 },
    boop: { x: W * 0.5, y: floorY + floorBand(true) / 2, size: 40 },
    silt: { x: home.x + home.width * 0.63, y: 104, size: 40 },
    armoury: { x: home.x + fs * 0.11, y: home.baseline - fs * 0.7 - 35, size: 65 },
    fleet: { x: W * 0.79, y: H * 0.175, size: 104 },
    boing: { x: 30, y: floorY - 16, size: 56 },
    heig: { x: W * 0.81, y: H * 0.81, size: 44 },
  }
}

const spareSlots = ({ width: W, height: H, wordmark }: StageGeometry): Slot[] =>
  wordmark.phone
    ? [
        { x: W * 0.5, y: H * 0.75, size: 56 },
        { x: W * 0.5, y: H * 0.87, size: 56 },
        { x: W * 0.08, y: H * 0.13, size: 48 },
      ]
    : [
        { x: W * 0.27, y: H * 0.8, size: 72 },
        { x: W * 0.66, y: H * 0.8, size: 72 },
        { x: W * 0.26, y: H * 0.15, size: 72 },
        { x: W * 0.76, y: H * 0.62, size: 72 },
        { x: W * 0.5, y: H * 0.86, size: 72 },
      ]

export function slotsFor(appIds: readonly string[], geometry: StageGeometry): Map<string, Slot> {
  const named = geometry.wordmark.phone ? phoneSlots(geometry) : desktopSlots(geometry)
  const spares = spareSlots(geometry)
  let nextSpare = 0
  return new Map(
    appIds.map((id) => {
      const own = named[id]
      if (own) return [id, own]
      const spare = spares[nextSpare % spares.length]!
      const round = Math.floor(nextSpare / spares.length)
      nextSpare += 1
      return [id, { ...spare, x: spare.x + round * spare.size }]
    }),
  )
}
