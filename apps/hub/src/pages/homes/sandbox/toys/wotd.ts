import type { Slot, Toy } from '../toy.ts'

const SAMPLE_WORDS = ['petrichor', 'gossamer', 'susurrus', 'limerence']
const TICK_MS = 120
const HOLD_TICKS = 60
const BLINK_MS = 450
const LABEL_GAP = 12

type Phase = 'type' | 'hold' | 'erase'

export const toy: Toy = {
  create({ slot, world, reducedMotion }) {
    let room: Slot = slot
    let wordIndex = 0
    let letters = reducedMotion ? SAMPLE_WORDS[0]!.length : 0
    let phase: Phase = reducedMotion ? 'hold' : 'type'
    let hold = 0
    let lastTick: number | null = null
    let cursorOn = false

    const word = (): string => SAMPLE_WORDS[wordIndex]!
    const fontSize = (): number => Math.max(world.phone ? 22 : 24, world.wordmark.fontSize * 0.15)

    const tick = (): void => {
      if (phase === 'type') {
        if (++letters >= word().length) {
          phase = 'hold'
          hold = 0
        }
      } else if (phase === 'hold') {
        if (++hold > HOLD_TICKS) phase = 'erase'
      } else if (--letters <= 0) {
        phase = 'type'
        wordIndex = (wordIndex + 1) % SAMPLE_WORDS.length
      }
    }

    return {
      step(now) {
        cursorOn = Math.floor(now / BLINK_MS) % 2 === 0
        if (lastTick === null) lastTick = now
        if (now - lastTick >= TICK_MS) {
          lastTick = now
          tick()
        }
      },

      draw(ctx, palette) {
        ctx.save()
        ctx.font = `italic 400 ${fontSize()}px "Instrument Serif", serif`
        ctx.textAlign = 'left'
        ctx.fillStyle = palette.fg
        const start = room.x - ctx.measureText(word()).width / 2
        const cursor = !reducedMotion && cursorOn ? '_' : ''
        ctx.fillText(word().slice(0, letters) + cursor, start, room.y)
        ctx.restore()
      },

      hits(x, y) {
        const size = fontSize()
        return (
          Math.abs(x - room.x) < room.size / 2 && Math.abs(y - room.y + size * 0.3) < size * 0.7
        )
      },

      poke() {
        wordIndex = (wordIndex + 1) % SAMPLE_WORDS.length
        letters = reducedMotion ? word().length : 0
        phase = reducedMotion ? 'hold' : 'type'
        hold = 0
      },

      resize(next) {
        room = next
      },

      label() {
        return { x: room.x, y: room.y + LABEL_GAP, side: 'below' }
      },
    }
  },
}
