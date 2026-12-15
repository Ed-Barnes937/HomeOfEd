import { type RecordedVoice, type Take } from './voice.ts'

const PRESS_SECONDS = 0.19
const PRESS_AND_RELEASE_SECONDS = 0.99

function takesOf(count: number, duration: number): Take[] {
  return Array.from({ length: count }, (_, at) => ({ start: at + 1, duration }))
}

export const CLICK_RECORDING: RecordedVoice = {
  kind: 'recorded',
  file: '/sound/sd-clicky.mp3',
  takes: takesOf(4, PRESS_SECONDS),
}

export const STAMP_RECORDING: RecordedVoice = {
  kind: 'recorded',
  file: '/sound/lock-closed.mp3',
  takes: takesOf(5, PRESS_AND_RELEASE_SECONDS),
}

export const BIN_RECORDING: RecordedVoice = {
  kind: 'recorded',
  file: '/sound/popper-empty.mp3',
  takes: takesOf(5, PRESS_AND_RELEASE_SECONDS),
}

export const NONE_LEFT_RECORDING: RecordedVoice = {
  kind: 'recorded',
  file: '/sound/low-thumps.mp3',
  takes: takesOf(6, PRESS_AND_RELEASE_SECONDS),
}
