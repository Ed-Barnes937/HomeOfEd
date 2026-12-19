import { FRAME_MS } from '../frameClock.ts'
import type { Toy, World } from '../toy.ts'

interface Cell {
  x: number
  size: number
}

const NOTES = ['#FF6B5C', '#FFB03A', '#6FE0A8', '#B78BFF']
const LIT_AT = [0, 3, 6, 10, 12, 14]
const PHONE_LIT_AT = [0, 3, 5, 6]
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 988, 1047, 1175, 1319, 1568, 1760]
const BLIP_VOLUME = 0.12
const BLIP_LENGTH = 0.28
const BEAT_MS = 210
const PULSE_FADE = 0.9

const cellsAlong = (world: World): Cell[] => {
  const count = world.phone ? 8 : 16
  const left = world.phone ? 86 : 118
  const right = world.phone ? 14 : 28
  const band = world.height - world.floorY
  const room = (world.width - left - right) / count
  const size = Math.min(room - (world.phone ? 6 : 8), band - 26)
  return Array.from({ length: count }, (_, i) => ({ x: left + room * i + room / 2, size }))
}

const patternFor = (count: number): boolean[] => {
  const litAt = count === 8 ? PHONE_LIT_AT : LIT_AT
  return Array.from({ length: count }, (_, i) => litAt.includes(i))
}

const blip = (audio: AudioContext, frequency: number): void => {
  const oscillator = audio.createOscillator()
  const gain = audio.createGain()
  const start = audio.currentTime
  oscillator.type = 'triangle'
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(BLIP_VOLUME, start + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + BLIP_LENGTH)
  oscillator.connect(gain).connect(audio.destination)
  oscillator.start(start)
  oscillator.stop(start + BLIP_LENGTH)
}

export const boopToy = (openAudio: () => AudioContext): Toy => {
  let audio: AudioContext | null = null
  return {
    create({ slot, world, reducedMotion }) {
      let rowY = slot.y
      let lit = patternFor(cellsAlong(world).length)
      let pulse = lit.map(() => 0)
      let playhead = -1

      const cellAt = (x: number, y: number): number => {
        if (y <= world.floorY) return -1
        return cellsAlong(world).findIndex((cell) => Math.abs(x - cell.x) < cell.size * 0.7)
      }

      return {
        step(now, frames) {
          pulse.forEach((level, i) => (pulse[i] = level * PULSE_FADE ** frames))
          const beat = Math.floor(now / BEAT_MS) % lit.length
          if (beat !== playhead) {
            playhead = beat
            if (lit[beat]) pulse[beat] = PULSE_FADE ** ((now % BEAT_MS) / FRAME_MS)
          }
        },

        draw(ctx, palette) {
          cellsAlong(world).forEach((cell, i) => {
            const size = cell.size * (1 + pulse[i]! * 0.28)
            ctx.beginPath()
            ctx.roundRect(cell.x - size / 2, rowY - size / 2, size, size, size * 0.28)
            if (lit[i]) {
              ctx.globalAlpha = 0.55 + pulse[i]! * 0.45
              ctx.fillStyle = NOTES[Math.floor(i / (lit.length / 4)) % 4]!
              ctx.fill()
            } else {
              ctx.globalAlpha = 1
              ctx.strokeStyle = palette.line
              ctx.lineWidth = 1.5
              ctx.stroke()
            }
            if (i === playhead) {
              ctx.globalAlpha = 0.5
              ctx.fillStyle = palette.muted
              ctx.beginPath()
              ctx.arc(cell.x, rowY + cell.size / 2 + 6, 1.8, 0, Math.PI * 2)
              ctx.fill()
            }
          })
          ctx.globalAlpha = 1
        },

        hits(x, y) {
          return cellAt(x, y) >= 0
        },

        poke(x, y) {
          const i = cellAt(x, y)
          if (i < 0) return
          lit[i] = !lit[i]
          if (reducedMotion) return
          pulse[i] = 1
          audio ??= openAudio()
          if (audio.state === 'suspended') void audio.resume()
          blip(audio, SCALE[Math.floor((i * 16) / lit.length) % 16]!)
        },

        resize(next) {
          rowY = next.y
          const count = cellsAlong(world).length
          if (count === lit.length) return
          lit = patternFor(count)
          pulse = lit.map(() => 0)
          playhead = -1
        },

        label() {
          return { x: world.phone ? 8 : 16, y: rowY, side: 'right' }
        },
      }
    },
  }
}

export const toy: Toy = boopToy(() => new AudioContext())
