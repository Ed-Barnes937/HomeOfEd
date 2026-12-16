export {
  coreDestruction,
  type CoreDestruction,
  type CoreDestructionRules,
  STARTING_RULES,
} from './coreDestruction.ts'

export const MODE_NAMES = ['coreDestruction'] as const

export type ModeName = (typeof MODE_NAMES)[number]
