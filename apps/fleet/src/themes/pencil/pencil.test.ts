import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { drawBoard } from '../../board/drawBoard.ts'
import { fitBoard } from '../../board/layout.ts'
import { createGame, type Level } from '../../game/game.ts'
import { PickController } from '../../game/pickController.ts'
import { recordDrawing } from '../../testing/recordingCanvas.ts'
import { PENCIL_FONT_FAMILY, PENCIL_FONT_URL } from './font.ts'
import { pencil } from './pencil.ts'

const SIZE = { width: 1180, height: 820 }
const MOTION = { seconds: 0, reducedMotion: false }
const LEVEL: Level = {
  cut: 8,
  readout: 'percent',
  planets: [
    { x: 0.3, y: 0.5, radius: 30, owner: 'you', ships: 20 },
    { x: 0.7, y: 0.4, radius: 24, owner: 'foe', ships: 12 },
    { x: 0.5, y: 0.75, radius: 18, owner: 'neutral', ships: 5 },
  ],
}

function boardWithAPick() {
  const game = createGame(LEVEL, 1)
  const picker = new PickController(game)
  picker.tap({ kind: 'planet', planet: 0 })
  picker.tap({ kind: 'planet', planet: 0, slice: 0 })
  picker.tap({ kind: 'planet', planet: 0, slice: 3 })
  return { game, picker, view: fitBoard(SIZE.width, SIZE.height) }
}

describe('Pencil', () => {
  it('draws the same lines frame after frame while nothing changes', () => {
    const { game, picker, view } = boardWithAPick()
    const frame = () =>
      recordDrawing((ctx) => drawBoard(ctx, pencil, view, SIZE, game, picker, null, MOTION))
    const first = frame()
    expect(first.length).toBeGreaterThan(0)
    expect(frame()).toEqual(first)
  })

  it('keeps a planet scribbled the same while its ship count changes', () => {
    const lines = (ships: number) =>
      recordDrawing((ctx) =>
        pencil.drawPlanet(ctx, { x: 300, y: 200, radius: 30, owner: 'foe', ships }, 1),
      ).filter((paint) => paint.kind !== 'text')
    expect(lines(13)).toEqual(lines(12))
  })

  it('keeps the selected planet and its picks scribbled the same between frames', () => {
    const planet = {
      x: 300,
      y: 200,
      radius: 40,
      owner: 'you' as const,
      ships: 20,
      cut: 8 as const,
      pick: [0, 1, 2],
    }
    const frame = () => recordDrawing((ctx) => pencil.drawSelectedPlanet(ctx, planet, 1))
    expect(frame()).toEqual(frame())
  })

  it('sounds like a pencil: every sound is scratched, mostly hiss', () => {
    for (const recipe of Object.values(pencil.sounds)) {
      const loudness = (tones: typeof recipe) => tones.reduce((sum, tone) => sum + tone.gain, 0)
      const hiss = recipe.filter((tone) => tone.wave === 'noise')
      expect(loudness(hiss)).toBeGreaterThan(loudness(recipe) / 2)
    }
  })

  it('writes every number in its own font, shipped with the app under a free licence', () => {
    expect(PENCIL_FONT_URL).toMatch(/^\/.*\.woff2$/)
    const file = join(import.meta.dirname, 'fonts', PENCIL_FONT_URL.split('/').pop()!)
    expect(existsSync(file)).toBe(true)
    expect(readFileSync(join(import.meta.dirname, 'fonts', 'OFL.txt'), 'utf8')).toContain(
      'SIL Open Font License',
    )

    const families = (font: string) =>
      font
        .replace(/^.*?px\s+/, '')
        .split(',')
        .map((family) => family.trim())
    expect(families(`1px ${pencil.tokens['--fleet-font']}`)[0]).toBe(`"${PENCIL_FONT_FAMILY}"`)

    const { game, picker, view } = boardWithAPick()
    const fonts = new Set(
      recordDrawing((ctx) => drawBoard(ctx, pencil, view, SIZE, game, picker, null, MOTION))
        .filter((paint) => paint.kind === 'text')
        .map((paint) => /font=([^;]*)/.exec(paint.style)![1]!),
    )
    expect(fonts.size).toBeGreaterThan(0)
    for (const font of fonts)
      expect(families(font)).toEqual([`"${PENCIL_FONT_FAMILY}"`, 'sans-serif'])
  })
})
