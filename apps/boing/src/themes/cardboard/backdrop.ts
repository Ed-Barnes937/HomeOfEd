import { ARENA } from '../../engine/index.ts'
import { PAPER, TABLE } from './paper.ts'

const FIBRES_PER_SQUARE_STEP = 2.4
const FIBRE_SEED = 7
const CENTRE_DASH = 2.2
const CENTRE_GAP = 1.6
const CENTRE_WIDTH = 0.28

function seeded(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

const painted = new Map<number, HTMLCanvasElement>()

export function paintBackdrop(pxPerStep: number): HTMLCanvasElement {
  const image = painted.get(pxPerStep) ?? paintTable(pxPerStep)
  painted.set(pxPerStep, image)
  return image
}

function paintTable(pxPerStep: number): HTMLCanvasElement {
  const image = document.createElement('canvas')
  image.width = ARENA.width * pxPerStep
  image.height = ARENA.height * pxPerStep
  const c = image.getContext('2d')
  if (!c) throw new Error('could not paint the backdrop: no 2D canvas')
  c.scale(pxPerStep, pxPerStep)
  c.fillStyle = TABLE
  c.fillRect(0, 0, ARENA.width, ARENA.height)

  const wash = c.createRadialGradient(
    ARENA.width / 2,
    ARENA.height * 0.45,
    6,
    ARENA.width / 2,
    ARENA.height / 2,
    ARENA.width * 0.7,
  )
  wash.addColorStop(0, 'rgba(255, 245, 255, 0.06)')
  wash.addColorStop(1, 'rgba(10, 6, 14, 0.22)')
  c.fillStyle = wash
  c.fillRect(0, 0, ARENA.width, ARENA.height)

  const next = seeded(FIBRE_SEED)
  const fibres = ARENA.width * ARENA.height * FIBRES_PER_SQUARE_STEP
  for (let fibre = 0; fibre < fibres; fibre++) {
    c.fillStyle = next() > 0.5 ? 'rgba(255, 255, 255, 0.07)' : 'rgba(0, 0, 0, 0.1)'
    c.save()
    c.translate(next() * ARENA.width, next() * ARENA.height)
    c.rotate(next() * Math.PI)
    c.fillRect(0, 0, 0.12 + next() * 0.3, 0.06)
    c.restore()
  }

  c.strokeStyle = PAPER
  c.globalAlpha = 0.35
  c.lineWidth = CENTRE_WIDTH
  c.lineCap = 'round'
  c.setLineDash([CENTRE_DASH, CENTRE_GAP])
  c.beginPath()
  c.moveTo(ARENA.width / 2, 1)
  c.lineTo(ARENA.width / 2, ARENA.height - 1)
  c.stroke()
  return image
}
