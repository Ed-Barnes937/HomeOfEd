import { fileURLToPath } from 'node:url'

import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'

const appDir = fileURLToPath(new URL('..', import.meta.url))

async function importProblems(file: string, source: string): Promise<string[]> {
  const [result] = await eslint.lintText(source, { filePath: `${appDir}src/${file}` })
  return (result?.messages ?? [])
    .filter((message) => message.ruleId === 'no-restricted-imports')
    .map((message) => message.message)
}

const forbidden: [string, string, string][] = [
  ['engine', 'engine/world.ts', "import { peg } from '../parts/peg.ts'"],
  ['engine', 'engine/world.ts', "import { coreClash } from '../modes/coreClash/index.ts'"],
  ['engine', 'engine/world.ts', "import { toyBox } from '../themes/toyBox.ts'"],
  ['engine', 'engine/world.ts', "import { run } from '../runner/headless/index.ts'"],
  ['parts', 'parts/peg.ts', "import { stepWorld } from '../engine/world.ts'"],
  ['parts', 'parts/peg.ts', "import { toyBox } from '../themes/toyBox.ts'"],
  ['parts', 'parts/peg.ts', "import { frame } from '../runner/onScreen/frame.ts'"],
  ['modes', 'modes/coreClash/rules.ts', "import { stepWorld } from '../../engine/world.ts'"],
  ['modes', 'modes/coreClash/rules.ts', "import { toyBox } from '../../themes/toyBox.ts'"],
  ['modes', 'modes/coreClash/rules.ts', "import { frame } from '../../runner/onScreen/frame.ts'"],
]

const allowed: [string, string, string][] = [
  ['engine', 'engine/world.ts', "import { step } from './step.ts'"],
  ['parts', 'parts/peg.ts', "import { type Moment } from '../engine/index.ts'"],
  ['modes', 'modes/coreClash/rules.ts', "import { type Moment } from '../../engine/index.ts'"],
  ['modes', 'modes/coreClash/rules.ts', "import { peg } from '../../parts/peg.ts'"],
  ['runner', 'runner/onScreen/frame.ts', "import { draw } from '../../themes/toyBox.ts'"],
  ['runner', 'runner/headless/run.ts', "import { step } from '../../engine/world.ts'"],
  ['themes', 'themes/toyBox.ts', "import { type Snapshot } from '../engine/index.ts'"],
]

const sourceFiles = [...forbidden, ...allowed].map(([, file]) => `src/${file}`)

const eslint = new ESLint({
  cwd: appDir,
  overrideConfig: {
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: appDir,
        projectService: { allowDefaultProject: [...new Set(sourceFiles)] },
      },
    },
  },
})

describe('folder boundaries', () => {
  it.each(forbidden)('%s: a forbidden import fails (%s: %s)', async (_folder, file, source) => {
    expect(await importProblems(file, source)).not.toEqual([])
  })

  it.each(allowed)('%s: a permitted import passes (%s: %s)', async (_folder, file, source) => {
    expect(await importProblems(file, source)).toEqual([])
  })
})
