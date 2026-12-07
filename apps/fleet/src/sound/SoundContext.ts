import { createContext } from 'react'

import { createWebAudioDriver } from './webAudioDriver.ts'
import type { SoundDriver } from './sound.ts'

export const SoundDriverContext = createContext<() => SoundDriver>(createWebAudioDriver)
