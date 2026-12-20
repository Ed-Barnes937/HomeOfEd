# 0147 - hub: the homepage becomes four selectable homes

- **Status:** Accepted
- **Date:** 2026-12-19

## Context

The hub homepage (`homeofed.com`) was one fixed layout: a wordmark and a rail of
animated app cards, with the app list, the preview drawers and the page all in
`pages/HomePage.tsx`. Ed wants the front door to feel like a place to play, and
four prototype looks were agreed (the Sandbox, Toy box, Console and Cards
layouts). A visitor should pick one on the homepage itself and have the choice
stick on that device. The tickets are in `.scratch/homepage-homes/issues/`; the
spec they cite stayed in the local tracker and is not committed.

## Decision

- **Homes, not themes.** A home is a layout. "Theme" stays light/dark, and every
  home works in both. The four homes are `sandbox` (labelled Sandbox, the
  default), `toybox` (Toy box), `console` (Console) and `polish` (Cards).
  "Polish" is the internal name only.
- **Eager shell, lazy homes.** `/` renders a small eager shell
  (`pages/HomeShell.tsx`) that holds the who's-playing chip and the home
  preferences, and lazy-loads the chosen home (`React.lazy` over a dynamic
  import, listed in `pages/homes/homes.ts`). Each home is its own chunk and only
  the chosen one is requested. The saved choice is read synchronously before
  first render, so the default home is never painted or fetched ahead of a saved
  non-default one. Reason: four rich homes would bloat one bundle, and a flash of
  the wrong home on every visit would be visible to a child.
- **One registry, fallback toys.** All four homes read one typed registry
  (`pages/appRegistry.ts`), seeded from the old `APPS` array. The preview drawers
  moved out of `HomePage.tsx` into `pages/previews.ts`, keyed by `kind`; Cards
  and Console run off them. Sandbox and Toy box have a bespoke toy per app id
  (`sandbox/toys/`, `toybox/toys/`) and a generic fallback toy for any app
  without one (`sandbox/fallbackToy.ts`, `toybox/FallbackToy.tsx`). Reason: adding an app to the
  registry must give a working, linked entry in all four homes with no other
  change; bespoke toys are optional follow-ups. The New and Updated pills keep
  coming from `appDates` and `pillFor`, so no home invents its own.
  - The sandbox toy contract (`pages/homes/sandbox/toy.ts`): one file per app
    id under `sandbox/toys/` exports `toy` with `create(setup)`. The instance
    must have `step(now, frames)`, `draw`, `hits`, `poke`, `label` and
    `resize`; `dispose`, `pokeEmpty`, the pointer channels, `behindWordmark`
    and `labelMoves` are optional. `resize` is required so a kept toy always
    follows its slot; `dispose` lets a toy clean up shared state when it is
    switched off.
  - `frames` is the time since the last step in 60Hz frames (0 on the first
    step, capped at 3). A toy advances by it rather than once per step, so it
    runs at the same speed on a 60Hz and a 120Hz screen. Under reduced motion
    `step` is never called.
- **Choices saved on the device.** The chosen home, the sandbox toggles and the
  last-opened stamps live in `localStorage` (keys `hoe.home.chosen`,
  `hoe.home.sandboxOff`, `hoe.home.lastOpened`), behind a small storage
  interface with an in-memory fake (`features/homePreferences`). A missing or
  corrupt value reads as the default, and an unknown saved home id reads as the
  default.
  - The toggles are stored as the set of switched-off app ids, so a new app is on
    by default.
  - At least 2 released apps stay on in the sandbox; the store and the UI both
    refuse a change that would leave fewer. A not-yet-released app (`href: null`)
    has no toggle and does not count.
  - Toggles affect only the sandbox; the other three homes always show every app.
  - Last opened is a timestamp per app id, stamped by the shell
    (`useStampOnOpen`) when an app link is followed from any home. It backs Console's order and its "Carry on" line,
    works signed out, and makes no backend call.
- **Why not the family service.** Per-child or cross-device storage would put a
  homepage preference behind sign-in and into the account layer, and the homepage
  must work for a signed-out visitor. Nothing here touches `/account`, the family
  service or hub's backend. Moving the choices there later is a separate
  decision.
- **Polish replaced the old page.** The Cards home is today's layout tidied and
  replaces `HomePage` outright; there is no fifth "classic" home.
- **Rules every home meets.** Reduced motion makes a home static (no rAF, a
  repaint on theme change) through `drivePreview`; every released app has a real
  link in the DOM in every home; no invented data or blurbs; both themes and both
  sizes; play-first copy that never frames an app as educational.

## Considered options

- **Rejected: nine other directions.** Wooden shelf, living wordmark, orbit, map
  (island and high street, counted as two), zine, swipe deck, featured slot and the desk were cut
  at planning and are not to be re-proposed.
- **Rejected: a "classic" fifth home.** Polish carries the old page's coverage
  forward instead.
- **Rejected: homes as themes.** It would blur two independent choices, layout
  and light/dark.
- **Rejected: storing the choices through the family service.** See above.
- **Rejected: one bundle holding every home.** See above.

## Consequences

- The shell and the picker are shared code; a home only has to read the registry
  and keep the shell's top-right corner clear.
- The home picker (`pages/HomePicker.tsx`: a "homes" button beside the chip,
  opening a sheet of four named thumbnails) lists the homes registered in the
  shell.
- The default home is `sandbox` (`DEFAULT_HOME` in `pages/homes/homes.ts`).
- A new app costs one registry entry; a bespoke toy for it is optional.
