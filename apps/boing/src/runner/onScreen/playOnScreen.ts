import { type BoardMap, createEngine, type Snapshot } from '../../engine/index.ts'
import { coreDestruction } from '../../modes/index.ts'
import { coreDestructionParts, sharedPartsBox } from '../../parts/index.ts'
import { createOnScreenRunner } from './onScreenRunner.ts'
import { BOING_TEST_HOOK_KEY, type BoingTestHook } from './testHook.ts'

export interface OnScreenMatch {
  readonly canvas: HTMLCanvasElement
  readonly map: BoardMap
  readonly seed: number
  draw(snapshot: Snapshot): void
}

export function freshSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0]!
}

export async function playOnScreen(match: OnScreenMatch): Promise<() => void> {
  const mode = coreDestruction()
  const engine = await createEngine({
    map: match.map,
    seed: match.seed,
    kinds: [...sharedPartsBox(mode.rules), ...coreDestructionParts(mode.rules)].filter((kind) =>
      mode.parts.includes(kind.name),
    ),
    mode,
  })
  const runner = createOnScreenRunner(engine, () => performance.now())
  const hooked = match.canvas as unknown as Record<string, BoingTestHook | undefined>
  const hook: BoingTestHook = { snapshot: () => runner.snapshot() }
  hooked[BOING_TEST_HOOK_KEY] = hook

  let frameId = requestAnimationFrame(function frame(at) {
    match.draw(runner.frame(at))
    frameId = requestAnimationFrame(frame)
  })

  return () => {
    cancelAnimationFrame(frameId)
    if (hooked[BOING_TEST_HOOK_KEY] === hook) delete hooked[BOING_TEST_HOOK_KEY]
    engine.destroy()
  }
}
