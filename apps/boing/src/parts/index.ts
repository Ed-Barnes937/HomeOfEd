import { type Mode, type PartKind } from '../engine/index.ts'
import { bumper } from './bumper.ts'
import { block } from './block.ts'
import { cannon } from './cannon.ts'
import { collector } from './collector.ts'
import { core } from './core.ts'
import { doubler } from './doubler.ts'
import { dropper } from './dropper.ts'
import { peg } from './peg.ts'
import { spinner } from './spinner.ts'
import { wall } from './wall.ts'

export interface SharedPartsRules {
  readonly dropperEverySteps: number
}

export function sharedPartsBox(rules: SharedPartsRules): readonly PartKind[] {
  return [dropper(rules.dropperEverySteps), peg, wall, spinner, bumper]
}

export interface CoreDestructionPartsRules {
  readonly coreHealth: number
  readonly blockHealth: number
}

export function coreDestructionParts(rules: CoreDestructionPartsRules): readonly PartKind[] {
  return [collector, doubler, cannon, block(rules.blockHealth), core(rules.coreHealth)]
}

export interface PartsRules extends SharedPartsRules, CoreDestructionPartsRules {}

export function partKindsFor(mode: Mode & { readonly rules: PartsRules }): readonly PartKind[] {
  return [...sharedPartsBox(mode.rules), ...coreDestructionParts(mode.rules)].filter((kind) =>
    mode.parts.includes(kind.name),
  )
}
