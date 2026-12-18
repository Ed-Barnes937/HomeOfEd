import { readFileSync } from 'node:fs'

import { type BoardMap } from '../../engine/index.ts'
import { coreDestructionMapContext, loadMapText, STARTERS } from '../../maps/index.ts'
import { FIRST_SEED } from '../../testing/seeds.ts'
import {
  formatReport,
  playSeeds,
  seedCountOf,
  seedsFrom,
  summarise,
  swapBuilds,
} from './balance.ts'

const [target, countText = '200'] = process.argv.slice(2)

function mapFor(name: string): BoardMap {
  const starter = STARTERS[name]
  if (starter) return starter
  const loaded = loadMapText(readFileSync(name, 'utf8'), coreDestructionMapContext)
  if (!loaded.ok) throw new Error(`${name} is not a readable map: ${loaded.reason}`)
  return loaded.map
}

if (!target) {
  console.error(
    `usage: pnpm --filter boing run balance <${Object.keys(STARTERS).join('|')}|map file> [seed count]`,
  )
  process.exit(1)
}

const count = seedCountOf(countText)
if (count === null) {
  console.error(`the seed count must be a whole number above 0, not "${countText}"`)
  process.exit(1)
}

const map = mapFor(target)
const seeds = seedsFrom(FIRST_SEED, count)
const asBuilt = summarise(await playSeeds(map, seeds))
const swapped = summarise(await playSeeds(swapBuilds(map), seeds))
console.log(formatReport(target, asBuilt, swapped))
