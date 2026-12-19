import type { Slot, Toy } from '../toy.ts'

const SAMPLE_WORDS = ['petrichor', 'gossamer', 'susurrus', 'limerence']
const TICK_MS = 120
const HOLD_TICKS = 60
const BLINK_MS = 450
const LABEL_GAP = 12
const CAPTION = 'do you know the meaning of'
const CAPTION_SCALE = 0.62
const CAPTION_LEAD = 1.05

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
    let top = room.y - fontSize()
    const fitted = (ctx: CanvasRenderingContext2D, size: number, text: string): number =>
      size * Math.min(1, room.size / widthAt(ctx, size, text))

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
        ctx.textAlign = 'left'
        const wordSize = fitted(ctx, fontSize(), longestLine(ctx, fontSize()))
        const captionSize = fitted(ctx, fontSize() * CAPTION_SCALE, CAPTION)
        const lineWidth = widthAt(ctx, wordSize, quoted(word()))
        const captionWidth = widthAt(ctx, captionSize, CAPTION)
        const gap = captionSize * 0.3
        const oneLine =
          captionWidth + gap + widthAt(ctx, wordSize, longestLine(ctx, wordSize)) <= room.size
        const captionY = oneLine ? room.y : room.y - wordSize * CAPTION_LEAD
        const captionX = oneLine
          ? room.x - (captionWidth + gap + lineWidth) / 2
          : room.x - captionWidth / 2
        const lineX = oneLine ? captionX + captionWidth + gap : room.x - lineWidth / 2
        top = captionY - captionSize * 0.8

        ctx.font = fontAt(captionSize)
        ctx.fillStyle = palette.muted
        ctx.fillText(CAPTION, captionX, captionY)
        ctx.font = fontAt(wordSize)
        ctx.fillStyle = palette.fg
        const cursor = !reducedMotion && cursorOn ? '_' : ''
        ctx.fillText(quoted(word().slice(0, letters) + cursor), lineX, room.y)
        ctx.restore()
      },

      hits(x, y) {
        const size = fontSize()
        return Math.abs(x - room.x) < room.size / 2 && y > top && y < room.y + size * 0.4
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

const quoted = (text: string): string => `"${text}"?`

const fontAt = (size: number): string => `italic 400 ${size}px "Instrument Serif", serif`

function widthAt(ctx: CanvasRenderingContext2D, size: number, text: string): number {
  ctx.font = fontAt(size)
  return ctx.measureText(text).width
}

function longestLine(ctx: CanvasRenderingContext2D, size: number): string {
  return SAMPLE_WORDS.map(quoted).reduce((longest, line) =>
    widthAt(ctx, size, line) > widthAt(ctx, size, longest) ? line : longest,
  )
}
