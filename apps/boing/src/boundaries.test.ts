import { fileURLToPath } from 'node:url'

import { ESLint } from 'eslint'
import { beforeAll, describe, expect, it } from 'vitest'

const appDir = fileURLToPath(new URL('..', import.meta.url))

const restrictionRules = new Set([
  'no-restricted-imports',
  'no-restricted-globals',
  'no-restricted-properties',
  'no-restricted-syntax',
])

async function restrictionProblems(file: string, source: string): Promise<string[]> {
  const [result] = await eslint.lintText(source, { filePath: `${appDir}src/${file}` })
  const fatal = result?.messages.find((message) => message.fatal)
  if (fatal) throw new Error(fatal.message)
  return (result?.messages ?? [])
    .filter((message) => message.ruleId !== null && restrictionRules.has(message.ruleId))
    .map((message) => message.message)
}

const forbiddenCrossings: [string, string, string][] = [
  ['engine', 'engine/lintFixture.ts', "import { peg } from '../parts/peg.ts'"],
  ['engine', 'engine/lintFixture.ts', "import { coreClash } from '../modes/coreClash/index.ts'"],
  ['engine', 'engine/lintFixture.ts', "import { toyBox } from '../themes/toyBox.ts'"],
  ['engine', 'engine/lintFixture.ts', "import { run } from '../runner/headless/index.ts'"],
  ['engine', 'engine/lintFixture.ts', "export const peg = import('../parts/peg.ts')"],
  ['parts', 'parts/lintFixture.ts', "import { stepWorld } from '../engine/world.ts'"],
  ['parts', 'parts/lintFixture.ts', "import { toyBox } from '../themes/toyBox.ts'"],
  ['parts', 'parts/lintFixture.ts', "import { frame } from '../runner/onScreen/frame.ts'"],
  ['parts', 'parts/lintFixture.ts', "export const world = import('../engine/world.ts')"],
  ['maps', 'maps/lintFixture.ts', "import { stepWorld } from '../engine/world.ts'"],
  ['maps', 'maps/lintFixture.ts', "import { toyBox } from '../themes/toyBox.ts'"],
  ['sound', 'sound/lintFixture.ts', "import { stepWorld } from '../engine/world.ts'"],
  ['sound', 'sound/lintFixture.ts', "import { toyBox } from '../themes/toyBox.ts'"],
  ['modes', 'modes/coreClash/lintFixture.ts', "import { stepWorld } from '../../engine/world.ts'"],
  ['modes', 'modes/coreClash/lintFixture.ts', "import { toyBox } from '../../themes/toyBox.ts'"],
  [
    'modes',
    'modes/coreClash/lintFixture.ts',
    "import { frame } from '../../runner/onScreen/frame.ts'",
  ],
  [
    'modes',
    'modes/coreClash/lintFixture.ts',
    "export const toyBox = import('../../themes/toyBox.ts')",
  ],
  [
    'calibration',
    'crossBrowser/calibrationLintFixture.ts',
    "import { ENGINE_CAPS } from '../engine/index.ts'\nexport { ENGINE_CAPS }",
  ],
  [
    'calibration',
    'crossBrowser/calibrationLintFixture.ts',
    "import { median } from './stressTiming.ts'\nexport { median }",
  ],
  [
    'calibration',
    'crossBrowser/calibrationLintFixture.ts',
    "import box2d from 'box2d3-wasm'\nexport { box2d }",
  ],
  [
    'calibration',
    'crossBrowser/calibrationLintFixture.ts',
    "export const engine = import('../engine/index.ts')",
  ],
  ['calibration', 'crossBrowser/calibrationLintFixture.ts', 'export const x = window.x'],
  [
    'calibration',
    'crossBrowser/calibrationLintFixture.ts',
    'export const now = globalThis.performance.now()',
  ],
  ['calibration', 'crossBrowser/calibrationLintFixture.ts', "export const x = self['x']"],
]

const allowedCrossings: [string, string, string][] = [
  ['calibration', 'crossBrowser/calibrationLintFixture.ts', 'export const now = performance.now()'],
  [
    'calibration',
    'crossBrowser/calibrationLintFixture.ts',
    "import box2d from 'box2d3-wasm/compat'\nexport { box2d }",
  ],
  ['engine', 'engine/lintFixture.ts', "import { step } from './step.ts'"],
  ['parts', 'parts/lintFixture.ts', "import { type Moment } from '../engine/index.ts'"],
  ['maps', 'maps/lintFixture.ts', "import { peg } from '../parts/peg.ts'"],
  ['sound', 'sound/lintFixture.ts', "import { type Moment } from '../engine/index.ts'"],
  [
    'modes',
    'modes/coreClash/lintFixture.ts',
    "import { type Moment } from '../../engine/index.ts'",
  ],
  ['modes', 'modes/coreClash/lintFixture.ts', "import { peg } from '../../parts/peg.ts'"],
  ['runner', 'runner/onScreen/lintFixture.ts', "import { draw } from '../../themes/toyBox.ts'"],
  [
    'runner',
    'runner/onScreen/lintFixture.ts',
    "export const toyBox = import('../../themes/toyBox.ts')",
  ],
  ['runner', 'runner/headless/lintFixture.ts', "import { step } from '../../engine/world.ts'"],
  ['themes', 'themes/lintFixture.ts', "import { type Snapshot } from '../engine/index.ts'"],
]

const forbiddenChance: [string, string, string][] = [
  ['engine', 'engine/lintFixture.ts', 'export const roll = Math.random()'],
  ['engine', 'engine/lintFixture.ts', 'export const angle = Math.sin(1)'],
  ['engine', 'engine/lintFixture.ts', 'const { atan2 } = Math\nexport const angle = atan2(1, 2)'],
  ['engine', 'engine/lintFixture.ts', 'export const square = 3 ** 2'],
  ['engine', 'engine/lintFixture.ts', 'export const now = globalThis.performance.now()'],
  ['engine', 'engine/lintFixture.ts', "import box2d from 'box2d3-wasm'\nexport { box2d }"],
  ['engine', 'engine/lintFixture.ts', "import box2d from 'box2d3-wasm/deluxe'\nexport { box2d }"],
  ['parts', 'parts/lintFixture.ts', 'export const now = Date.now()'],
  ['parts', 'parts/lintFixture.ts', 'export const angle = Math.cos(1)'],
  ['parts', 'parts/lintFixture.ts', 'requestAnimationFrame(() => undefined)'],
  ['parts', 'parts/lintFixture.ts', "import box2d from 'box2d3-wasm/compat'\nexport { box2d }"],
  ['modes', 'modes/coreClash/lintFixture.ts', 'export const now = performance.now()'],
  ['modes', 'modes/coreClash/lintFixture.ts', 'export const cube = Math.pow(2, 3)'],
  ['modes', 'modes/coreClash/lintFixture.ts', 'setTimeout(() => undefined, 10)'],
  ['themes', 'themes/lintFixture.ts', 'export const now = performance.now()'],
  ['themes', 'themes/toyBox/lintFixture.ts', 'requestAnimationFrame(() => undefined)'],
  ['themes', 'themes/lintFixture.ts', 'export const today = new Date()'],
  ['themes', 'themes/lintFixture.ts', 'export const now = window.performance.now()'],
  ['themes', 'themes/lintFixture.ts', 'export const today = new window.Date()'],
  ['themes', 'themes/lintFixture.ts', 'export const now = globalThis.performance.now()'],
  ['themes', 'themes/lintFixture.ts', 'export const now = globalThis.Date.now()'],
  ['themes', 'themes/toyBox/lintFixture.ts', 'window.requestAnimationFrame(() => undefined)'],
  ['themes', 'themes/toyBox/lintFixture.ts', "self['setTimeout'](() => undefined, 10)"],
  ['themes', 'themes/lintFixture.ts', 'export const { performance } = window'],
]

const allowedChance: [string, string, string][] = [
  ['engine', 'engine/lintFixture.ts', "import box2d from 'box2d3-wasm/compat'\nexport { box2d }"],
  [
    'engine',
    'engine/lintFixture.ts',
    'export const exact = Math.sqrt(2) + Math.imul(3, 4) + Math.floor(1.5)',
  ],
  ['runner', 'runner/headless/lintFixture.ts', 'export const now = performance.now()'],
  [
    'runner',
    'runner/onScreen/lintFixture.ts',
    'requestAnimationFrame((at) => performance.now() - at)',
  ],
  ['themes', 'themes/lintFixture.ts', 'export const wobble = Math.sin(Math.random())'],
  ['themes', 'themes/lintFixture.ts', 'export const density = window.devicePixelRatio'],
  ['themes', 'themes/lintFixture.ts', 'export const density = globalThis.devicePixelRatio'],
]

const sourceFiles = [
  ...forbiddenCrossings,
  ...allowedCrossings,
  ...forbiddenChance,
  ...allowedChance,
].map(([, file]) => `src/${file}`)

const eslint = new ESLint({
  cwd: appDir,
  overrideConfig: {
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: appDir,
        projectService: {
          allowDefaultProject: [...new Set(sourceFiles)],
          maximumDefaultProjectFileMatchCount_THIS_WILL_SLOW_DOWN_LINTING: 20,
        },
      },
    },
  },
})

const coldStartTimeout = 60_000

beforeAll(async () => {
  await restrictionProblems('engine/lintFixture.ts', 'export {}')
}, coldStartTimeout)

describe('folder boundaries', () => {
  it.each(forbiddenCrossings)(
    '%s: a forbidden import fails (%s: %s)',
    async (_folder, file, source) => {
      expect(await restrictionProblems(file, source)).not.toEqual([])
    },
  )

  it.each(allowedCrossings)(
    '%s: a permitted import passes (%s: %s)',
    async (_folder, file, source) => {
      expect(await restrictionProblems(file, source)).toEqual([])
    },
  )
})

describe('determinism rule', () => {
  it.each(forbiddenChance)(
    '%s: chance, time or loose maths fails (%s: %s)',
    async (_folder, file, source) => {
      expect(await restrictionProblems(file, source)).not.toEqual([])
    },
  )

  it.each(allowedChance)('%s: exact code passes (%s: %s)', async (_folder, file, source) => {
    expect(await restrictionProblems(file, source)).toEqual([])
  })
})
