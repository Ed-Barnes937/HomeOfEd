# 03 - The signed-in player: their own maps, their name, home and switch

Status: ready-for-agent
Type: task
Blocked by: 02

boing is behind the estate gate but reads `window.localStorage` directly
(`apps/boing/src/pages/shelfContext.ts`), so every child sees one shared shelf, and nothing
on the page says who is signed in or leads home.

## Wanted

- Maps (`boing.map.<n>`) and device state (`boing.device`) are kept per signed-in profile
  with `profileStorage` from `@hoe/accounts` (prefix `boing.map.`, key `boing.device`),
  the player read with `readFamilySession()`, and the page reloading on a player change
  with `reloadOnPlayerChange`. Read `packages/accounts/README.md` "In a gated app's
  browser code" and ADR 0094 first; fleet (`apps/fleet/src/pages/HomePage.tsx`,
  `journey/progress.ts`) is the nearest example. Legacy unscoped maps are adopted the
  package's standard way. Refused storage still falls back to memory.
- The page shows who is signed in (the player circle / initial, see `playerCircle` and
  `profileInitial` in `@hoe/accounts` and how boids, wotd or armoury use them), a home
  button (`hubUrlFor`) and a way to switch player (`switchPlayerUrlFor`). Icons, no words,
  with aria-labels; styled as page furniture from the theme tokens; they must not shrink
  the arena noticeably or collide with the tray, shelf button or run controls at phone
  size. Signed out (local dev without the gate) shows home only, as the other apps do.
- Reproduce first: an iwft where player A builds a map, then the page is opened as player
  B and A's map is not on B's shelf, and A's is back when A returns. Fleet's
  `testing/setFamilyCookie` shows how tests sign a player in.
- ADR `docs/adr/0149-boing-per-profile-maps.md` (short; points at 0094). Update
  `apps/boing/CLAUDE.md` rules and CONTEXT.md ("kept on the device" becomes per player).
