import {
  type BoardMap,
  createEngine,
  type Moment,
  type Ranking,
  type Snapshot,
} from '../../engine/index.ts'
import { coreDestruction, type CoreDestructionRules } from '../../modes/index.ts'
import { partKindsFor } from '../../parts/index.ts'
import { type Ghost } from '../../themes/index.ts'
import {
  createOnScreenRunner,
  listening,
  type Speed,
  type SteppingEngine,
} from './onScreenRunner.ts'
import { BOING_TEST_HOOK_KEY, type BoingTestHook } from './testHook.ts'

const RESULT_HOLD_MS = 3000
const BUILD_SEED = 0

export interface OnScreenBoard {
  readonly canvas: HTMLCanvasElement
  readonly map: BoardMap
  draw(snapshot: Snapshot): void
}

export interface OnScreenBuild extends OnScreenBoard {
  ghost(): Ghost | null
  drawInputs(): readonly unknown[]
}

export interface OnScreenMatch extends OnScreenBoard {
  readonly seed?: number
  readonly rules?: Partial<CoreDestructionRules>
  readonly wrapEngine?: (engine: SteppingEngine) => SteppingEngine
  readonly onMoments?: (moments: readonly Moment[]) => void
  readonly onStrain?: () => void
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

async function startMatch(map: BoardMap, seed: number, rules?: Partial<CoreDestructionRules>) {
  const mode = coreDestruction(rules)
  const engine = await createEngine({
    map,
    seed,
    kinds: partKindsFor(mode),
    mode,
  })
  return { mode, engine }
}

export async function stillOf(map: BoardMap): Promise<Snapshot> {
  const { engine } = await startMatch(map, BUILD_SEED)
  const still = engine.snapshot()
  engine.destroy()
  return still
}

export async function showBuild(board: OnScreenBuild): Promise<() => void> {
  const build = await stillOf(board.map)
  const { canvas } = board
  let drawn: readonly unknown[] = []
  return showOnCanvas(
    canvas,
    {
      seed: null,
      snapshot: () => build,
      ghost: () => board.ghost(),
      build: () => board.map,
      redraw: () => (drawn = []),
    },
    () => {
      const inputs = [
        board.ghost(),
        ...board.drawInputs(),
        canvas.clientWidth,
        canvas.clientHeight,
        window.devicePixelRatio,
      ]
      if (sameInputs(inputs, drawn)) return
      drawn = inputs
      board.draw(build)
    },
  )
}

function sameInputs(inputs: readonly unknown[], drawn: readonly unknown[]): boolean {
  return inputs.length === drawn.length && inputs.every((input, at) => input === drawn[at])
}

export async function playOnScreen(match: OnScreenMatch): Promise<OnScreenRun> {
  const seed = match.seed ?? freshSeed()
  const { mode, engine } = await startMatch(match.map, seed, match.rules)
  const isOver = () => mode.isOver()
  const wrapped = match.wrapEngine ? match.wrapEngine(engine) : engine
  const stepped = match.onMoments ? listening(wrapped, match.onMoments) : wrapped
  const runner = createOnScreenRunner(stepped, () => performance.now(), isOver, match.onStrain)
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
