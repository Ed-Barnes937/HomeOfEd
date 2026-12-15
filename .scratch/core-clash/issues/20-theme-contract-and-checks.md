# The theme contract and its checks

Type: grilling
Status: resolved
Blocked by: none

## Question

Exactly what must a theme supply (a drawing per part kind, marbles, shots, the mode layer, effects per moment, a sound per moment), what do the automatic checks measure and what are their pass marks, and what does a new part or a new mode owe every theme?

## Notes carried in

- From [The engine and mode seam](09-engine-and-mode-seam.md): each theme holds a drawing for every part kind by name, with no default, and a missing one fails a check. A mode gets one draw layer for its own state, drawn by the theme. Themes draw through a view. Every moment on the list is owed a sound by every theme.
- From [Engine bake-off on the Air](06-engine-bake-off.md): WebGL2, instanced, on the main thread. Pixels needs hard pixels without smoothing; neon needs additive blending.
- From [Name and look](11-name-and-look.md): sprites are baked per theme and per side colour and rebuilt when either changes; every theme is checked against every allowed colour pair.
- From [Sound](13-sound.md): one fixed sound list that every theme supplies.
- From [Kid-proofing](12-kid-proofing.md): the shelf pictures are drawn by the theme; wiggle (hint), shake (refusal) and a greyed Play are states every theme must draw.

## Answer

Resolved 2026-12-15, in three short rounds with Ed.

A theme is a complete set: a drawing for everything on the arena, a restyle
of the page furniture, and an entry for every moment. Automatic checks prove
that every theme reads in every colour pair a child can pick, and they block a
merge. The checks are on us; a child still picks any theme with any of the 20
allowed pairs. Nothing softens for a new part or a new mode, and nothing waits
for Ed's eye.

**What a theme supplies**

- **Backdrop.**
- **A drawing for every part kind**, covering: placed, ghost (while sliding),
  tray icon, three damage stages (whole, cracked, nearly gone) for parts that
  can be hurt, and any setting that changes behaviour (stops shots must be
  visible).
- **Marbles:** four looks, one per value.
- **Shots:** one design drawn at eight sizes. Size carries the value; a theme
  may add to it but not replace it.
- **The mode layer** for each mode (core destruction's is empty).
- **An effect entry for every moment.** The entry may say "nothing". A missing
  entry fails; a deliberate blank passes.
- **A sound for every moment and every editor sound**, as
  [Sound](13-sound.md) decided. A sound is never blank.
- **The page furniture's style.** The tray, ring and shelf are ordinary page
  furniture that a theme restyles (colours, outlines, corners). They are not
  drawn on the canvas.
- **Smooth or stepped motion.** Wiggle and shake are one shared motion; a
  theme only chooses smooth or stepped (pixels steps).
- **Its picker picture:** one fixed tiny scene (a core, a cannon, a few
  marbles), the same scene in every theme, drawn live in the current colours.
  No extra art.

**What is shared, not per theme**

- One set of button icons (play, pause, undo, bin and the rest), recoloured by
  the theme.
- The wiggle and shake motion.
- The armed and selected highlights.

**The checks**

- They look at the baked pictures, not at the colours a theme says it uses.
  Neon's glow and paper's texture make stated colours unreliable.
- They measure at the size things appear on the Air. Four marble values that
  only differ when zoomed in do not differ.
- For every theme and each of the 20 allowed pairs, three things must tell
  apart: the two sides, the four marble values, and parts from the backdrop.
- **Pass marks are calibrated, not invented:** red against pink (known bad
  from the name and look prototype) must fail, orange against teal must pass,
  and the marks sit between. They are recorded in the repo and changed only on
  purpose.
- A failure blocks the merge. The fix is to the theme. No pair is ever greyed
  out in one theme; the same 20 work everywhere.
- **Colour-blind run:** a report kept in the repo, not a blocker. With
  colour-alone sides some pairs are expected to fail it. The one exception:
  the first-open pair, orange and teal, must pass it in every theme.
- **Completeness:** every part kind has every state in every theme, every
  moment has an effect entry and a sound in every theme. Anything missing
  fails.

**The sheet**

- A hidden page beside the bench page shows every part, state and marble in
  every theme and pair, for looking at. Numbers do not catch an ugly or
  confusing drawing.
- Ed's look is welcome any time but is not a gate. A theme ships on the
  automatic checks, and anything he dislikes is fixed forward.
- Neon under load (whether the glow washes out at 1,500 shots) gets no check
  and no sign-off. Ed: assume it is fine and fix forward.

**What a new part owes**

- Its drawing in all states, its tray icon, and the sound and effect entry for
  any new moment, in every theme, in the same change. No placeholder, no
  flag. Otherwise it does not merge.

**What a new mode owes**

- Its mode layer in every theme, its own parts and moments on the same terms,
  and its end-of-match picture.
- A mode with more than two sides owes its own colour check. The 20-pair
  check covers two sides only.

**My reading, not confirmed in so many words**

- Ed did not see this answer before I closed the ticket. Each point was
  agreed as a numbered recommendation; the wording and grouping are mine.
- "Fix forward" on the sheet replaces the sign-off Ed had agreed a round
  earlier. I read it as covering a fifth theme and a new part too.
- It does not touch the sound ticket's rule that Ed and the kids sign off each
  theme's sounds by ear. That was not raised here and stands.
- A fifth theme owes exactly this list and passes the same checks. Not asked
  as its own question.
- The win moment is one of the ten moments, so a theme's win picture is that
  moment's effect entry.

**Not tested**

- No pass mark exists yet. Whether one set of marks can fail red against pink
  and pass all 20 allowed pairs in all four themes is unknown until the checks
  are built; pixels and neon are the likeliest to need redrawing.
- Whether three damage stages read on a block at the Air's size.
- How the measuring is done (which colour difference, which colour-blind
  simulation, where the baking runs in CI) is the build's job.

**Carried to later tickets**

- **The spec and the build slices:** the checks and the sheet page are built
  with toy box, before the second theme. Each later theme's ticket is done
  when the checks pass. The pass marks file and the colour-blind report are
  kept in the repo.

**Terms** (for the app's `CONTEXT.md` once the app exists): **theme
contract** (everything a theme must supply), **page furniture** (the tray,
ring, shelf and buttons: restyled by a theme, not drawn by it), **damage
stage** (whole, cracked, nearly gone), **effect entry** (a theme's answer to a
moment, which may be "nothing"), **theme checks** (the automatic tell-apart
and completeness checks), **pass mark**, **the sheet** (the hidden page that
shows every drawing in every theme and pair).
