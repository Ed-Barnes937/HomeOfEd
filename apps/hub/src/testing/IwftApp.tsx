// Browser side of the .iwft harness: pull the real backend (router + PGlite
// WASM + in-memory blobs) into the CT bundle and expose its dispatcher for the
// page.route trampoline. Module init runs once per test page = fresh DB per test.
//
// Unlike dev's createSimulatorDispatch(), the harness wires the backend itself:
// it needs the DbClient handle (to run mountApp({ seed }) before the first
// query) and the test-auth seam (mountApp({ user }) header → ctx.auth), which
// the simulator's dispatch-only factory deliberately doesn't expose.
import {
  ConsoleLogger,
  createContext,
  createDispatcher,
  exposeDispatcher,
  InMemoryBlobStore,
} from '@hoe/backend-kit'
import { freshTestDb } from '@hoe/db'
import { applyPendingSeed, testUserAuth } from '@hoe/test-kit/browser'
import type {
  IdentityMeOutput,
  ListChildrenOutput,
  MintSessionTokenInput,
  MintSessionTokenOutput,
  SaveSummaryOutput,
} from '@hoe/accounts'
import { FAMILY_SESSION_COOKIE } from '@hoe/accounts'
import { FakeFamilyClient } from '@hoe/accounts/testing/fake'
import { useEffect, useState } from 'react'

import { App } from '../App.tsx'
import {
  createHomePreferences,
  type HomePreferences,
} from '../features/homePreferences/homePreferences.ts'
import { InMemoryPreferenceStorage } from '../features/homePreferences/preferenceStorage.ts'
import { APPS, type AppEntry } from '../pages/appRegistry.ts'
import { AppsProvider } from '../pages/useApps.ts'
import { rememberProfile } from '../features/account/silentRenewal.ts'
import { migrations } from '../server/migrations.ts'
import { appRouter } from '../server/router.ts'
import { hubSchema } from '../server/schema.ts'
import { DrizzleHealthStore } from '../server/store.ts'

import { HOMES, type HomeEntry } from '../pages/homes/homes.ts'
import { SandboxToysProvider } from '../pages/homes/sandbox/SandboxToysProvider.ts'

import { FAKE_HOMES } from './fakeHomes.tsx'
import {
  EXTRA_APPS_KEY,
  EXTRA_HOMES_KEY,
  HOME_CHOSEN_KEY,
  PROBE_TOYS_KEY,
  SANDBOX_OFF_KEY,
} from './homeFixture.ts'
import { PROBE_TOYS } from './probeToys.ts'
import {
  FAMILY_DOWN_KEY,
  FAMILY_DELAYS_KEY,
  FAMILY_SAVE_SUMMARY_FAILS_KEY,
  FAMILY_INVITE_CODE,
  FAMILY_SEED_KEY,
  type FamilySeed,
  FIXTURE_PARENT,
  type CountedFamilyCall,
  FAMILY_CALLS_KEY,
  type FamilyCallTally,
  type FamilyDelays,
} from './familyFixture.ts'

exposeDispatcher(
  (async () => {
    // Fresh PGlite, migrated, then any stashed seed — all before the
    // dispatcher exists, so seeding always precedes the app's first query.
    const db = await applyPendingSeed(await freshTestDb(hubSchema, migrations))
    return createDispatcher({
      router: appRouter,
      createContext: createContext({
        store: new DrizzleHealthStore(db),
        blobs: new InMemoryBlobStore(),
        logger: new ConsoleLogger({ app: 'hub', mode: 'iwft' }),
        auth: testUserAuth,
      }),
    })
  })(),
)

// The family service is a separate origin with its own backend, so the tRPC
// trampoline cannot serve it. One fake per page, signed out, holding the one
// household a test can sign into.
// The service keeps its own clock, so a test can move the device's (page.clock).
const ServiceDate = Date
const pageGlobals = globalThis as unknown as Record<string, unknown>
const tally: FamilyCallTally = {
  calls: { me: 0, listChildren: 0, mintSessionToken: 0, saveSummary: 0 },
  answered: { me: 0, listChildren: 0, mintSessionToken: 0, saveSummary: 0 },
}
pageGlobals[FAMILY_CALLS_KEY] = tally

// Counts calls, so a test can tell "nothing was minted" from "a mint was refused",
// and can make a call answer late (FamilyDelays).
class HarnessFamilyClient extends FakeFamilyClient {
  delays: FamilyDelays = {}

  override me(): Promise<IdentityMeOutput> {
    return this.counted('me', () => super.me())
  }

  override listChildren(): Promise<ListChildrenOutput> {
    return this.counted('listChildren', () => super.listChildren())
  }

  override mintSessionToken(input: MintSessionTokenInput): Promise<MintSessionTokenOutput> {
    return this.counted('mintSessionToken', () => super.mintSessionToken(input))
  }

  override saveSummary(): Promise<SaveSummaryOutput> {
    return this.counted('saveSummary', () =>
      pageGlobals[FAMILY_SAVE_SUMMARY_FAILS_KEY] === true
        ? Promise.reject(new Error('the save summary is unreachable'))
        : super.saveSummary(),
    )
  }

  private async counted<T>(method: CountedFamilyCall, call: () => Promise<T>): Promise<T> {
    tally.calls[method] += 1
    const delay = this.delays[method]
    if (delay === 'never') return new Promise<T>(() => undefined)
    if (delay !== undefined) await new Promise((resolve) => setTimeout(resolve, delay))
    try {
      return await call()
    } finally {
      tally.answered[method] += 1
    }
  }
}

// Seeded saves move the service's clock back while they are written.
let serviceClockOffsetMs = 0
const familyClient = new HarnessFamilyClient({
  inviteCode: FAMILY_INVITE_CODE,
  parents: [FIXTURE_PARENT],
  now: () => new ServiceDate(ServiceDate.now() - serviceClockOffsetMs),
})
const seed = pageGlobals[FAMILY_SEED_KEY] as FamilySeed | undefined
const seeded = seed === undefined ? null : seedHousehold(seed).then(applyOutage)
if (seeded === null) applyOutage()

// After any seeding, which goes through the fake's own API.
function applyOutage(): void {
  if (pageGlobals[FAMILY_DOWN_KEY] === true) {
    familyClient.failWith(new Error('the family service is unreachable'))
  }
  familyClient.delays = (pageGlobals[FAMILY_DELAYS_KEY] as FamilyDelays | undefined) ?? {}
}

// What a parent did on an earlier visit, through the fake's own API.
async function seedHousehold(seed: FamilySeed): Promise<void> {
  await familyClient.signIn({ email: FIXTURE_PARENT.email, password: FIXTURE_PARENT.password })
  const ids = new Map([[FIXTURE_PARENT.name, FIXTURE_PARENT.id]])
  for (const name of seed.profiles) {
    const profile = await familyClient.addChild({ displayName: name, username: name.toLowerCase() })
    ids.set(name, profile.id)
  }
  for (const save of seed.saves ?? []) {
    const sub = ids.get(save.by)!
    familyClient.signInAs(
      sub === FIXTURE_PARENT.id
        ? { sub, role: 'parent', name: save.by }
        : { sub, role: 'child', parentId: FIXTURE_PARENT.id, name: save.by },
    )
    serviceClockOffsetMs = save.agoMs
    await familyClient.put({ appId: save.appId, slotKey: `${save.appId}:save`, blob: '{}' })
    serviceClockOffsetMs = 0
  }
  familyClient.clearTokenSession()
  if (seed.playing !== undefined) playAs(seed.playing, ids.get(seed.playing)!)
  const remembered = ids.get(seed.remembered)!
  rememberProfile(remembered)
  if (seed.rememberedDeleted === true) await familyClient.deleteChild({ id: remembered })
  if (!seed.signedIn) await familyClient.signOut()
}

// The cookie a pick would have left, decodable by readFamilySession (unsigned, like the fake's).
function playAs(name: string, sub: string): void {
  const now = Date.now()
  const claims =
    sub === FIXTURE_PARENT.id
      ? { sub, role: 'parent', name, iat: now, exp: now + 86_400_000 }
      : { sub, role: 'child', parentId: FIXTURE_PARENT.id, name, iat: now, exp: now + 86_400_000 }
  const bytes = new TextEncoder().encode(JSON.stringify(claims))
  const payload = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
  document.cookie = `${FAMILY_SESSION_COOKIE}=${payload}.unsigned; path=/`
}

const harnessApps: readonly AppEntry[] = [
  ...APPS,
  ...((pageGlobals[EXTRA_APPS_KEY] as AppEntry[] | undefined) ?? []),
]

function harnessHomePreferences(): HomePreferences {
  const preferences = createHomePreferences({
    apps: harnessApps,
    storage: new InMemoryPreferenceStorage(),
  })
  const saved = pageGlobals[HOME_CHOSEN_KEY]
  if (typeof saved === 'string') preferences.setHome(saved)
  for (const id of (pageGlobals[SANDBOX_OFF_KEY] as string[] | undefined) ?? [])
    preferences.setOn(id, false)
  return preferences
}

const harnessToys = pageGlobals[PROBE_TOYS_KEY] === true ? PROBE_TOYS : new Map()

function harnessHomes(): readonly HomeEntry[] {
  return pageGlobals[EXTRA_HOMES_KEY] === true ? [...HOMES, ...FAKE_HOMES] : HOMES
}

export function IwftApp() {
  const [ready, setReady] = useState(seeded === null)
  useEffect(() => {
    void seeded?.then(() => setReady(true))
  }, [])
  const [homePreferences] = useState(harnessHomePreferences)
  const [homes] = useState(harnessHomes)
  return ready ? (
    <AppsProvider value={harnessApps}>
      <SandboxToysProvider value={harnessToys}>
        <App familyClient={familyClient} homePreferences={homePreferences} homes={homes} />
      </SandboxToysProvider>
    </AppsProvider>
  ) : null
}
