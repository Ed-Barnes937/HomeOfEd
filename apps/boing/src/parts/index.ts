import { type PartKind } from '../engine/index.ts'
import { dropper } from './dropper.ts'
import { peg } from './peg.ts'
import { wall } from './wall.ts'

export interface SharedPartsRules {
  readonly dropperEverySteps: number
}

export function sharedPartsBox(rules: SharedPartsRules): readonly PartKind[] {
  return [dropper(rules.dropperEverySteps), peg, wall]
}
