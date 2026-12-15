import { type BoardMap, createEngine, type Ranking, type Snapshot } from '../../engine/index.ts'
import { coreDestruction } from '../../modes/index.ts'
import { coreDestructionParts, sharedPartsBox } from '../../parts/index.ts'
import { createOnScreenRunner, type Speed } from './onScreenRunner.ts'
import { BOING_TEST_HOOK_KEY, type BoingTestHook } from './testHook.ts'

const RESULT_HOLD_MS = 3000
const BUILD_SEED = 0

export interface OnScreenBoard {
  readonly canvas: HTMLCanvasElement
  readonly map: BoardMap
  draw(snapshot: Snapshot): void
}

export interface OnScreenMatch extends OnScreenBoard {
  readonly seed?: number
  onOver(ranking: Ranking): void
  onDone(): void
}

export interface OnScreenRun {
  readonly seed: number
  setSpeed(speed: Speed): void
  pause(): void
  resume(): void
  stop(): void
}

function freshSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0]!
}

async function startMatch(map: BoardMap, seed: number) {
  const mode = coreDestruction()
  const engine = await createEngine({
    map,
    seed,
    kinds: [...sharedPartsBox(mode.rules), ...coreDestructionParts(mode.rules)].filter((kind) =>
      mode.parts.includes(kind.name),
    ),
    mode,
  })
  return { mode, engine }
}

export async function showBuild(board: OnScreenBoard): Promise<() => void> {
  const { engine } = await startMatch(board.map, BUILD_SEED)
  const build = engine.snapshot()
  engine.destroy()
  return showOnCanvas(board.canvas, { seed: null, snapshot: () => build }, () => board.draw(build))
}

export async function playOnScreen(match: OnScreenMatch): Promise<OnScreenRun> {
  const seed = match.seed ?? freshSeed()
  const { mode, engine } = await startMatch(match.map, seed)
  const isOver = () => mode.isOver()
  const runner = createOnScreenRunner(engine, () => performance.now(), isOver)
  let overAt: number | null = null
  let done = false

  const stopShowing = showOnCanvas(
    match.canvas,
    { seed, snapshot: () => runner.snapshot() },
    (at) => {
      match.draw(runner.frame(at))
      if (done || !isOver()) return
      if (overAt === null) {
        overAt = at
        match.onOver(mode.ranking())
      } else if (at - overAt >= RESULT_HOLD_MS) {
        done = true
        match.onDone()
      }
    },
  )

  return {
    seed,
    setSpeed: (speed) => runner.setSpeed(speed),
    pause: () => runner.pause(),
    resume: () => runner.resume(),
    stop() {
      stopShowing()
      engine.destroy()
    },
  }
}

function showOnCanvas(
  canvas: HTMLCanvasElement,
  hook: BoingTestHook,
  frame: (at: number) => void,
): () => void {
  const hooked = canvas as unknown as Record<string, BoingTestHook | undefined>
  hooked[BOING_TEST_HOOK_KEY] = hook
  let frameId = requestAnimationFrame(function next(at) {
    frame(at)
    frameId = requestAnimationFrame(next)
  })
  return () => {
    cancelAnimationFrame(frameId)
    if (hooked[BOING_TEST_HOOK_KEY] === hook) delete hooked[BOING_TEST_HOOK_KEY]
  }
}
