import { type PartKind } from '../engine/index.ts'
import { cannon } from './cannon.ts'
import { collector } from './collector.ts'
import { doubler } from './doubler.ts'
import { dropper } from './dropper.ts'
import { peg } from './peg.ts'
import { wall } from './wall.ts'

export interface SharedPartsRules {
  readonly dropperEverySteps: number
}

export function sharedPartsBox(rules: SharedPartsRules): readonly PartKind[] {
  return [dropper(rules.dropperEverySteps), peg, wall]
}

export function coreDestructionParts(): readonly PartKind[] {
  return [collector, doubler, cannon]
}
