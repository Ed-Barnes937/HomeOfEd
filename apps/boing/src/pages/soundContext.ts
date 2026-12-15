import { createContext } from 'react'

import { createSoundLayer, createWebAudioOutput, type SoundLayer } from '../sound/index.ts'
import { toyBox } from '../themes/index.ts'

export const SoundContext = createContext<SoundLayer | undefined>(undefined)

let deviceSound: SoundLayer | undefined

export function browserSound(): SoundLayer {
  deviceSound ??= createSoundLayer({
    output: createWebAudioOutput(),
    sounds: toyBox.sounds,
    clock: () => performance.now(),
    random: Math.random,
  })
  return deviceSound
}
