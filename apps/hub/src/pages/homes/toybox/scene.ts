import type { Box } from './layout.ts'

export interface Point {
  x: number
  y: number
}

export interface Viewport {
  width: number
  height: number
}

export interface Scene {
  viewport: Viewport
  phone: boolean
  baseScale: number
  floor: Box
  keepClear: Box[]
  boxArt: Box & { rotation: number }
  box: Box
  mouth: Point
  nest: Point
  rug: Point & { diameter: number }
  sun: Box
}

const BOX_ART = { width: 380, height: 300, rotation: -5 }
const EDGE = 10
const CORNER_PAD = 8

export function isPhone(viewport: Viewport): boolean {
  return viewport.width <= 760
}

function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value))
}

function rotateAbout(point: Point, centre: Point, degrees: number): Point {
  const angle = (degrees * Math.PI) / 180
  const dx = point.x - centre.x
  const dy = point.y - centre.y
  return {
    x: centre.x + dx * Math.cos(angle) - dy * Math.sin(angle),
    y: centre.y + dx * Math.sin(angle) + dy * Math.cos(angle),
  }
}

export function rotatedBounds(width: number, height: number, degrees: number) {
  const angle = (degrees * Math.PI) / 180
  const cos = Math.abs(Math.cos(angle))
  const sin = Math.abs(Math.sin(angle))
  return { width: width * cos + height * sin, height: width * sin + height * cos }
}

export function sceneFor(viewport: Viewport, chrome: readonly Box[]): Scene {
  const { width: vw, height: vh } = viewport
  const phone = isPhone(viewport)
  const baseScale = phone ? 0.6 : clamp(Math.min(vw / 1440, vh / 800), 0.7, 1.15)

  const boxWidth = BOX_ART.width * (phone ? 0.74 : 1.05 * baseScale)
  const boxHeight = BOX_ART.height * (boxWidth / BOX_ART.width)
  const keepClear = chrome.map((box) => ({
    x: box.x - CORNER_PAD,
    y: box.y - CORNER_PAD,
    width: box.width + 2 * CORNER_PAD,
    height: box.height + 2 * CORNER_PAD,
  }))

  const bounds = rotatedBounds(boxWidth, boxHeight, BOX_ART.rotation)
  const artX = vw * (phone ? -0.03 : 0.035)
  const artY = vh * (phone ? 0.075 : 0.16)
  const natural = {
    x: artX + (boxWidth - bounds.width) / 2,
    y: artY + (boxHeight - bounds.height) / 2,
    width: bounds.width,
    height: bounds.height,
  }
  const drop = Math.max(
    0,
    ...keepClear
      .filter((clear) => overlaps(clear, natural))
      .map((clear) => clear.y + clear.height - natural.y),
  )
  const boxArt = {
    x: artX,
    y: artY + drop,
    width: boxWidth,
    height: boxHeight,
    rotation: BOX_ART.rotation,
  }
  const centre = { x: boxArt.x + boxWidth / 2, y: boxArt.y + boxHeight / 2 }
  const k = boxWidth / BOX_ART.width
  const box = {
    x: centre.x - bounds.width / 2,
    y: centre.y - bounds.height / 2,
    width: bounds.width,
    height: bounds.height,
  }
  const inBox = (x: number, y: number) =>
    rotateAbout({ x: boxArt.x + x * k, y: boxArt.y + y * k }, centre, BOX_ART.rotation)

  const diameter = phone ? 560 : Math.min(vw * 0.55, vh * 0.95, 760)
  const rug = phone
    ? { x: vw * 0.55, y: vh * 0.6, diameter }
    : { x: vw * 0.66, y: vh * 0.53, diameter }

  return {
    viewport,
    phone,
    baseScale,
    floor: { x: EDGE, y: EDGE, width: vw - 2 * EDGE, height: vh - 2 * EDGE },
    keepClear,
    boxArt,
    box,
    mouth: inBox(190, 140),
    nest: inBox(196, 116),
    rug,
    sun: phone
      ? { x: vw * 0.35, y: vh * 0.3, width: vw * 0.7, height: vh * 0.28 }
      : { x: vw * 0.5, y: -20, width: vw * 0.36, height: vh * 0.52 },
  }
}

function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height
}
