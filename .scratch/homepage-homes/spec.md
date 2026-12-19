# Hub homepage homes

The hub homepage (`apps/hub`, `homeofed.com`) becomes four selectable **homes**.
A visitor picks one on the homepage itself and the choice sticks on that device.

| Internal name | Label on screen | Prototype | Role |
|---|---|---|---|
| `sandbox` | Sandbox | `toy-a.html` | the default |
| `toybox` | Toy box | `shelf-b.html` | option |
| `console` | Console | `kid-b.html` | option |
| `polish` | Cards | `evo-a.html` | option; replaces today's page |

"Home" is the layout. "Theme" stays light/dark, and every home works in both.

## Primary source for the look

The four prototypes are the agreed look and feel. They are throwaway standalone
HTML, not code to port: everything is rebuilt in `apps/hub` test-first.

- Branch `reference/homepage-glow-up-prototypes` (on origin, never merged, no PR),
  folder `reference/homepage-glow-up/`. Read a file with
  `git show origin/reference/homepage-glow-up-prototypes:reference/homepage-glow-up/<file>`,
  or check the folder out into a scratch directory with `git archive`.
- The same folder sits untracked in the planning worktree at
  `/Users/edward.barnes@glean.co/Code/Worktrees/HomeOfEd/homepage-glow-up/reference/homepage-glow-up/`.
- Viewer: `index.html`, params `?variant=` `&theme=light|dark` `&size=desktop|phone`.
- `shared.js` holds the card preview drawers (lifted from `pages/HomePage.tsx`)
  and the prototype app list. Its blurbs are invented; do not copy them.

Never copy the prototype folder into the feature branch.

## Architecture

### Eager shell

`/` renders a small eager shell. It holds:

- the **app registry** (below)
- the **who's-playing chip**, as today: `readFamilySession()` from `@hoe/accounts`,
  avatar circle or "Sign in", linking to `/account`, re-read on `pageshow`
- the **home picker**
- the **home preferences** (below), read synchronously before first render

The shell lazy-loads the chosen home. Each home is its own chunk
(`React.lazy` over a dynamic import). Only the chosen home's chunk is requested.
Because the saved choice is read before first render, the default home is never
painted or fetched before a saved non-default one.

### App registry

One typed registry that all four homes read. Per app: stable `id`, display
`name`, `kind` (the preview drawer), `href` (`null` for a not-yet-released app),
`pkg` (joins to `appDates`), `status`, optional `soonLabel`, a one-line `blurb`.
Today's `APPS` array in `pages/HomePage.tsx` is its seed.

- New and Updated pills come from the existing `appDates` / `pillFor`. No home
  invents its own.
- Blurbs: agents draft one play-first line per app; Ed approves them at the
  first hands-on check. No blurb frames an app as educational.
- The preview drawers (`drawBoids` ... `drawIdle`, `drivePreview`) move out of
  `HomePage.tsx` into their own module, keyed by `kind`. Polish and Console run
  off them.
- Sandbox and Toy box have a bespoke toy per app, keyed by app `id`, and a
  **generic fallback toy** for any app with none. Adding an app to the registry
  must produce a working, linked entry in all four homes with no other change.

### Home preferences

Saved in `localStorage`, per device. Per-child storage through the family
service is out of scope. One module behind a small storage interface with an
in-memory fake. A missing or corrupt value reads as the default.

- **Chosen home.** Default `sandbox`. An unknown saved id reads as the default.
- **Sandbox toggles.** Stored as the set of switched-off app ids, so a new app
  is on by default. Rules:
  - every released app is on by default, on phones too
  - at least 2 released apps stay on; the store and the UI both refuse a change
    that would leave fewer
  - a not-yet-released app (`href: null`, HEIG today) has no toggle and does not
    count towards the 2
  - toggles affect only the sandbox; the other three homes always show every app
- **Last opened.** A timestamp per app id, stamped by the shell when a visitor
  follows an app link from any home. Backs Console's order and its "Carry on"
  line. Works signed out. No backend call.

### Home picker

One component in the eager shell, the same in every home: a small "homes"
button beside the who's-playing chip (top right). It opens a sheet with four
named thumbnails (Sandbox, Toy box, Console, Cards), the current one marked.
Choosing one saves it and swaps the home in place, no reload. The button and
sheet are keyboard-operable, focus returns to the button on close, and Escape
closes. A child must be able to use it: big targets, names with pictures.

The picker lists the homes registered in the shell, so it works while only some
are built. Thumbnails are small code-drawn pictures, one per home.

## The homes

Each ships as a polished, final version of its prototype. The representation of
each app in the prototypes (the sandbox toys, the Toy box SVG toys) is liked and
kept; agents rebuild them to match. Ed draws no art.

### Sandbox (`toy-a.html`), the default

One full-screen canvas around a huge "home of ed" wordmark where the apps
coexist: sand piling on the letters (Silt), boids following the pointer, a
marble cannon (boing), boop cells, the espy ink blot, Fleet planets, fridge
magnets, an Armoury sword and wand, a karesansui disc, the word of the day, and
a "?" for the not-yet-released app. Tap a toy to poke it. Each toy's
always-visible label is a real link into the app.

- An "all toys" list holds every app. Each released app has its link and a
  toggle that removes it from or restores it to the sandbox. A switched-off app
  stays in the list, link working. HEIG is listed with no link and no toggle.
- Fix from the prototype: the moving Boids label overlaps other labels; on a
  phone the hint text sits over the sand bed.

### Toy box (`shelf-b.html`)

Hand-drawn SVG toys tipped out of a box onto a rug. Drag and throw with
inertia. Tap opens a card with the app's name, blurb and a Play button (a real
link). Dark mode is a torch that follows the pointer.

- Fix from the prototype: labels crowd each other on a phone.

### Console (`kid-b.html`)

A games-console home screen: a hero for the selected app, a scroll-snap row of
tiles, the whole screen crossfading to the focused app's colour. Swipe, tap,
arrow keys, Enter and wheel all work.

- Tiles are ordered by last opened, most recent first, then registry order for
  apps never opened. The hero says "Carry on, 2 days ago" for an app with a
  stamp and nothing for one without. A first-time or signed-out visitor sees
  registry order and no line.
- Fix from the prototype: the avatar was a stub link. It is the shell's real
  who's-playing chip.

### Polish (`evo-a.html`), labelled "Cards"

Today's layout tidied: wordmark bottom-left with its hop, a three-column rail of
larger previews sized so all cards fit without an inner scrollbar, two columns
on a phone. It replaces today's `HomePage` outright; there is no "classic" home.
Today's `home.iwft.tsx` coverage carries over.

## Rules every home meets

- **Reduced motion.** Under `prefers-reduced-motion` a home is static: no rAF,
  no looping motion, and it repaints on a theme change. This is the
  `drivePreview(frame, drive, settle)` pattern.
- **Access.** Every released app has a real `<a href>` in the DOM in every
  home, reachable by keyboard and named for a screen reader. Canvas homes keep
  these links outside or over the canvas. The not-yet-released app is present
  and plainly not a link.
- **Real data only.** No "Robin", no invented recency, no invented blurbs.
- **Both themes, both sizes.** Deliberate at 1440x800 and 390x844, light and
  dark. No horizontal page overflow except Console's tile row.
- **Tone.** Play-first. No copy frames the apps as educational.
- **Repo rules.** TDD, SCSS modules, `*.iwft.tsx` for whole-page behaviour and
  `*.test.ts` for logic, fakes over mocks, no cross-app imports, surgical
  changes, no prose comments in code, never an em dash.

## Rules with a named test

Each of these has a ticket that owns its test:

| Rule | Ticket |
|---|---|
| At least 2 released apps stay on in the sandbox | 02 (store), 10 (UI) |
| The home choice and the toggles persist | 02 (store), 04 and 10 (UI) |
| Only the chosen home's chunk is requested | 03, 06 |
| No flash of the default home | 03, 06 |
| An app with no bespoke toy gets the fallback | 06 (sandbox), 14 (toy box) |

## Out of scope

- Per-child or cross-device storage of the choices.
- Any change to `/account`, the family service or hub's backend.
- Play tracking beyond the local last-opened stamp.
- The nine cut directions: wooden shelf, living wordmark, orbit, map (island,
  high street), zine, swipe deck, featured slot, the desk.

## Gates

- Reviewers judge screenshots against the prototype file for that home at
  1440x800 and 390x844, light and dark.
- **Hands-on stop 1**, after ticket 11: shell, picker, Polish and Sandbox with
  toggles work end to end on the feature branch. Ed looks; he also approves the
  blurbs here.
- **Hands-on stop 2**, after ticket 20: the last visual gate has run in
  Chromium, WebKit and Firefox. Ed checks on a real phone and in Zen before the
  PR to main. The live homepage does not change until that PR.

## Build order

Shell, registry and picker with Polish first; then Sandbox with its toggles;
then Console; then Toy box. Tickets are in `issues/`.

## Board

| # | Ticket | Blocked by | Builder | Round |
|---|---|---|---|---|
| 01 | App registry and the previews module | none | Sonnet | 1 |
| 02 | Home preferences store | none | Sonnet | 1 |
| 03 | Eager shell and lazy-loaded homes | 01, 02 | Sonnet | 2 |
| 04 | The home picker | 03 | Sonnet | 3 |
| 05 | Polish home: the tidied look | 03 | Opus | 3 |
| 06 | Sandbox: the stage, labels and fallback toy | 03 | Opus | 3 |
| 19 | ADR and docs for the homes | 03 | Sonnet | 3 |
| 07 | Sandbox toys: Silt sand, Boids, boing cannon | 06 | Opus | 4 |
| 08 | Sandbox toys: fridge magnets, espy, karesansui, WOTD | 06 | Opus | 4 |
| 09 | Sandbox toys: Fleet, Armoury, boop | 06 | Opus | 4 |
| 10 | Sandbox: the "all toys" list and its toggles | 02, 06 | Opus | 4 |
| 11 | Sandbox: phone fixes, final look, becomes the default | 07, 08, 09, 10 | Opus | 5, then hands-on stop 1 |
| 12 | Console home: hero, tile row and every input | 03 | Opus | 6 |
| 14 | Toy box: the rug, the box, the card and the fallback toy | 03 | Opus | 6 |
| 13 | Last opened: the shell stamps it, Console orders by it | 12 | Sonnet | 7 |
| 15 | Toy box: drag and throw with inertia | 14 | Opus | 7 |
| 16 | Toy box toys: Boids, fridge magnets, WOTD, espy, karesansui | 14 | Opus | 7 |
| 17 | Toy box toys: boop, Silt, Armoury, Fleet, boing, and HEIG | 14 | Opus | 7 |
| 18 | Toy box: the dark-mode torch, phone labels, final look | 15, 16, 17 | Opus | 8 |
| 20 | Last visual gate in Chromium, WebKit and Firefox | 04, 05, 11, 13, 18, 19 | Opus | 9, then hands-on stop 2 |

Console and Toy box (12, 14) are unblocked after 03 but are held until after
hands-on stop 1, so a taste call on the shell or picker lands before two more
homes are built on it. A home ticket's lead runs on Opus; the others on Sonnet.
