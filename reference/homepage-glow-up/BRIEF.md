# Homepage glow-up prototypes - builder brief

PROTOTYPE. Throwaway. Everything in this folder exists to help Ed pick a
direction for a homepage overhaul of homeofed.com (the `hub` app). Nothing here
ships.

## What homeofed is

A personal home for small play-first toys, mostly used by Ed and his young
kids. Tone: warm, quiet, handmade, playful. The current tagline is "A quiet
corner, full of little ideas". Never frame the apps as educational.

The current homepage (`apps/hub/src/pages/HomePage.tsx`, styles alongside) is a
warm-paper page: the wordmark "home of ed" bottom-left, a right rail with a
two-column grid of small cards, each with a 96px-tall live canvas preview.

## What you are building

Each variant is ONE self-contained HTML file in this folder, named exactly as
your task says (for example `shelf-a.html`). `index.html` is a tabbed shell that
loads each variant in an iframe. Do not edit `index.html`, `shared.js`,
`shared.css`, this brief, or any other builder's files. Do not touch anything
outside this folder.

Every variant must:

- Work when opened from `file://` with no build step and no server. No npm, no
  bundler, no ES module imports of local files. Inline your CSS and JS in the
  file. The only allowed external requests are the Google Fonts import that
  `shared.css` already makes (you may add another Google font if the direction
  needs one).
- Include `<link rel="stylesheet" href="shared.css" />` and
  `<script src="shared.js"></script>`.
- Show all 10 live apps and the one "soon" app (HEIG), each reachable in one
  obvious action, each live one linking to its real `href` (use
  `target="_top"`).
- Include the wordmark "home of ed" somewhere, a sign-in / who's-playing
  affordance (a stub link is fine; fake a signed-in child called "Robin" if the
  direction benefits), and respect the theme: `shared.js` sets
  `data-theme="light|dark"` on `<html>` from `?theme=`, and `shared.css` gives
  you the palette as CSS variables. A direction may bring its own palette, but
  both themes must look deliberate.
- Work at desktop width (about 1440 x 800) and phone width (390 x 844, touch).
  The shell has a Phone toggle. No horizontal page overflow unless the design
  is a deliberate horizontal scroller.
- Honour `prefers-reduced-motion` (`Hoe.reduce` is true under it): no looping
  motion of your own.
- Be structurally committed to its direction. Do not fall back to a card grid
  unless your task says so. Variants within a direction must differ in
  structure from each other, not just in colour.

## shared.js - the API

`window.Hoe`:

- `Hoe.APPS` - array of `{ name, kind, href, blurb }`. `href` is `null` for the
  soon app. `Hoe.LIVE` is the same list without it.
- `Hoe.start(canvas, kind, { zoom, still })` - runs that app's live preview
  loop on a `<canvas>`. The canvas must already have its CSS size and be in the
  document. The drawers were designed for a roughly 250 x 96 CSS px canvas with
  hard-coded sizes, so on a bigger canvas pass `zoom` (for example a 750 x 288
  canvas with `zoom: 3`); keep the logical size (CSS size / zoom) somewhere
  near 160-300 wide by 90-140 tall or the drawing floats in empty space.
  Backgrounds are transparent. Returns `{ stop(), redraw() }`.
- `Hoe.startAll(root?)` - starts every `<canvas data-kind="...">` under root
  (set `data-zoom` on the canvas for zoom). Call after layout.
- `Hoe.setDark(bool)`, `Hoe.dark.current`, `Hoe.reduce`, `Hoe.ACCENT`.

The kinds: boids, magnets, word, ink, garden, boop, silt, armoury, fleet,
boing, idle. You do not have to use these previews everywhere. Where the
direction calls for an object, a building or a bespoke animation, draw your own
(SVG or canvas). Bespoke art that sells the direction is the point; the shared
previews are a fallback and a time-saver.

`paper.webp` in this folder is the handmade-paper texture the current page
uses (soft-light overlay, see `HomePage.module.scss`).

## Quality bar

This is a look-and-feel prototype: it should be convincing enough at a glance
that Ed can judge the direction, including hover/tap feel and the first two
seconds of arriving. It does not need tests, error handling, accessibility
completeness or clean code. Spend the effort on art direction, composition and
interaction feel.

## Before you report

Open each of your files in headless Chromium and look at screenshots yourself
at 1440x800 and 390x844, light and dark (`?theme=dark`). If Playwright is not
importable from this repo, try `npx playwright` or
`"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --screenshot=<path> --window-size=1440,800 file://<abs path>`.
Save screenshots under the scratch directory your task names, not in the repo.
Fix what looks broken: overlapping text, things off-screen, blank canvases,
unreadable dark theme, console errors.

Report in under 150 words: the files written, one sentence on what each
variant does, anything that does not work, and which screenshots you actually
looked at. Do not claim a check you did not run.

## Gotchas

- Start every file with `<!doctype html>` and `<meta charset="utf-8" />`, or the previews print mojibake.
- Never use the em dash character anywhere; use a plain hyphen.
