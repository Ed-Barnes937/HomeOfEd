# Name and look

Type: grilling
Status: claimed
Blocked by: 01

## Question

What is the app called (its apps/ name and subdomain), what are the teams called, and what is the visual direction, all clearly our own rather than MIKAN's? Who makes the art?

## Working notes (ticket still open, 2026-12-12)

Round 1 with Ed. "Teams" in the question means **sides**, the rules ticket's word.

Settled so far:

- **Who makes the art:** everything that moves or is placed is drawn in code.
  Ed's own art stays optional for the backdrop and the hub tile. Reopened only
  if the chosen look needs more.
- **Telling sides apart:** colour plus a mark on the big parts (cores,
  cannons), marbles and shots colour only. Agreed in principle; Ed wants to
  see it, and the look prototype shows it with a switch.
- **Themes:** a theme defines everything a player sees, so more can be added
  later. Whether the first release ships one look or a picker waits on the
  look.
- **The name:** describes the whole toy, not one mode. No "core" and no
  "destruction". "Core" stays as the part's name in code and docs.

Open:

- **The look.** Ed could not choose from words (toy may feel juvenile, neon is
  niche, flat on black is too plain), so it went to a prototype:
  [Core Clash look prototype](https://claude.ai/artifact/25fmpgHzvc2vMGaUJteqTv),
  a private artifact. Six looks over one looping stand-in match: A toy box,
  B neon, C flat on black, D paper cut-out, E workshop (wood, brass, glass),
  F arcade pixels. Switches for the colour pair and the side marks, and a
  sheet of eight sides in each look. Source: one HTML file at
  `.scratch/core-clash/look-prototype/index.html`, kept off main on the
  throwaway branch `core-clash-look-prototype` (commit ac3ecd9).
- **The pair that ships** waits on the look.
- **The name itself.** Candidates put to Ed in round 2.

Notes on the prototype:

- Six looks, one over the prototype skill's cap of five, because Ed asked for
  many. They differ in material and not in layout, on purpose: the editor
  ticket fixed the layout.
- Every look is one object (colours, a paint routine, a marble, a shot, a
  backdrop) over shared part shapes. That is evidence a theme is cheap as
  data when everything is drawn in code; a picker and per-theme checks are
  the real cost.
- The stand-in match drops marbles about twice as fast as the rules' starting
  numbers so there is enough on screen to judge. It says nothing about
  performance or balance.
- Checked in headless Chrome only (laptop size, and phone size in portrait
  where it is too small to judge). Not seen on the Air or a real phone.

### Round 2 with Ed, 2026-12-12

Ed's answers:

- **Looks:** A toy box, B neon, D paper and F pixels are all liked; C flat on
  black and E workshop are dropped. Lean further into the pixels for F and
  into cardboard depth for the big parts in D. Ed is minded to ship all four
  with a picker and accept the cost: "it'd be a real feature".
- **Marks:** no. Sides read fine by colour alone. This reverses round 1.
- **Colours:** not one fixed pair; each side picks its colour.
- **Name:** none of clatter, rumpus, plink, tumble, volley. One word is right;
  it should be a soft word roughly related to the app.

Prototype second pass (same link): four looks; D is now stacked cardboard with
a paper top; F is real hard pixels (every part baked into an outlined sprite
with a few colours, moving a pixel at a time); marks removed; a colour picker
per side from eight colours.

What the second pass showed me:

- Picking colours forces all art to be drawn in code or recoloured from a
  palette, which confirms round 1's answer on who makes the art.
- Close colours are a real problem without marks. Red against pink is
  readable on the parts, which sit in their own halves, but marbles and shots
  cross the centre line and the brightest red marble is near a mid pink one.
  Brightness already carries marble value, so it cannot also separate sides.
- Hard pixels need drawing without smoothing. Canvas 2D cannot turn that off
  for shapes, so the prototype bakes and thresholds every sprite; whichever
  renderer the bake-off picks has to allow that.

### Round 3 with Ed, 2026-12-12

Ed agreed to all six recommendations:

- **The two reworked looks** (cardboard and paper, hard pixels) go far enough
  to commit to; the build refines them.
- **Four themes ship:** toy box, neon, cardboard and paper, pixels. Toy box is
  what a child sees first and is the one the game is built on; the other
  three follow, each as its own build ticket, cardboard and paper next.
- **Close colours:** eight colours, and a side cannot take the same colour as
  the other side or either of its neighbours.
- **Colours live on the device**, remembered between visits. A map only knows
  left and right.
- **All four themes are open from the start**, remembered on the device.
  Nothing is earned.
- **Every theme is checked automatically against every allowed colour pair:**
  sides tell apart, the four marble values tell apart, parts stand off the
  backdrop.

Not answered: whether anyone who plays is colour-blind (asked three times).

**Name:** Ed ruled out playground marble words, words for a small scrap, and
soft motion or sound words. The direction is "the stuff itself", as silt is.
