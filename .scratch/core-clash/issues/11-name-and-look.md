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
  `.scratch/core-clash/look-prototype/index.html` (local, git-ignored, not yet
  on a throwaway branch).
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
