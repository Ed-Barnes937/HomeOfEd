# Name and look

Type: grilling
Status: resolved
Blocked by: 01

## Question

What is the app called (its apps/ name and subdomain), what are the teams called, and what is the visual direction, all clearly our own rather than MIKAN's? Who makes the art?

## Answer

Grilled with Ed over five rounds, 2026-12-11 and 12, with a look prototype in
the middle because the look could not be chosen from words. "Teams" in the
question means **sides**, the rules ticket's word.

Prototype (throwaway, the primary source for the themes):
[Core Clash look prototype](https://claude.ai/artifact/25fmpgHzvc2vMGaUJteqTv),
a private artifact. Four themes over one looping stand-in match, a colour
picker per side, and a sheet of eight colours in each theme. The source is one
HTML file, kept off main on the throwaway branch `core-clash-look-prototype`
at `.scratch/core-clash/look-prototype/index.html` (commit ac3ecd9).

**The name**

- The app is **boing**: `apps/boing`, `boing.homeofed.com`. One soft lowercase
  word for the whole toy, not for one mode.
- "Core Clash" remains only the label of this planning effort and its folder.
  "Core" stays the name of the part in code and docs.

**Sides**

- A side has no name and no mark. A side is its colour, and children call it
  by that. Nothing on screen names a side.
- Eight colours are on offer, in wheel order: orange, yellow, green, teal,
  blue, purple, pink, red. A side cannot take the other side's colour or
  either of its neighbours on the wheel, which leaves 20 allowed pairs.
- The choice lives on the device and is remembered between visits. A map
  knows only left and right.

**Themes**

- Four themes ship, all open from the start, the choice remembered on the
  device. Nothing is earned.
  - **Toy box:** chunky plastic with thick outlines on a cream table.
  - **Neon:** glowing outlines on near-black.
  - **Cardboard and paper:** big parts are stacked card with a paper top;
    small details are paper stickers; dark sugar paper table.
  - **Pixels:** hard pixels. Every part is a small outlined sprite with a few
    colours that moves a pixel at a time; spinners and cannons turn in steps.
- A theme defines everything a player sees: backdrop, parts, marbles, shots,
  effects, the tray and its buttons, the win moment. The rules never name
  what is on screen, so themes can be added later.
- A theme may draw a thing in its own shape (the pixel theme's shots are
  diamonds) but never changes its size or behaviour in the match.
- Each theme chooses how a brighter marble looks (shinier, fuller glow, an
  extra paper layer, a bigger highlight). Brightness alone is not enough.
- **Build order:** the game is built on toy box, which is also what a child
  sees on first open. The other three follow as one build ticket each,
  cardboard and paper next.

**Who makes the art**

- Everything is drawn in code. The colour picker requires it: a part must be
  redrawn in any of eight colours. Ed's own art stays optional for the hub
  tile.

**The pickers**

- One paintbrush button in the tray's top row, usable only while building.
  It opens a small panel: four theme pictures, and a row of colour dots for
  each side with the blocked colours greyed out. No text.

**Checks**

- Every theme is checked automatically against every allowed colour pair:
  the two sides tell apart, the four marble values tell apart, and parts
  stand off the backdrop. The check also runs each pair as a colour-blind
  player would see it.

**Tried and ruled out**

- **Flat shapes on black** (prototype C): clean but too plain, and the
  nearest to how the genre usually looks.
- **Workshop: wood, brass and glass** (prototype E): not picked.
- **A mark per side** (a shape on cores and cannons): agreed in round 1,
  then dropped once Ed saw it. Colour alone reads.
- **One fixed pair of colours.** Replaced by the picker.
- **One look only.** Ed chose to accept the cost of four: "it'd be a real
  feature".
- **Names:** clatter, rumpus, plink, tumble, volley; playground marble words
  (taw, aggie); words for a small scrap; soft motion words; material words
  (cobble, geode). Ed's own choice was boink, changed to boing because boink
  is also slang.

**My reading, not confirmed in so many words**

- Sides have no names. Ed's answer to "do sides have names?" was "no"; I said
  how I read it and he did not correct it.
- On first open the sides are orange and teal.
- The colour-blind run in the checks. Ed never said whether anyone who plays
  is colour-blind (asked three times); I said the check would cover it and he
  did not object.

**Not tested**

- No child has seen any theme. Ed chose from his own look.
- I checked the prototype in a headless browser only, not on the Air or a
  real phone. On a phone held upright it is too small to judge.
- The prototype lets any two different colours be picked. Blocking the
  neighbours and the picker panel are not prototyped.
- Red against pink is what showed the problem with close colours: the parts
  read, but marbles and shots cross the centre line and a bright red marble
  sits near a mid pink one. The neighbour rule removes that pair; the checks
  have to confirm the 20 that remain.
- Neon's glow adds up where things overlap. Whether it washes out at 1,500
  shots is unmeasured.
- The prototype's match is a rough stand-in, dropping marbles about twice as
  fast as the rules' starting numbers. It says nothing about performance or
  balance.

**Carried to later tickets**

- **The engine and mode seam:** a theme supplies the drawing for every part
  kind, so a mode that brings its own parts must be drawn by every theme.
  Sprites are baked per theme and per side colour and rebuilt when either
  changes. In the prototype a theme is one small object (colours, a paint
  routine, a marble, a shot, a backdrop) over shared part shapes.
- **Engine bake-off on the Air:** the chosen renderer must draw hard pixels
  without smoothing (Canvas 2D cannot turn smoothing off for shapes, so the
  prototype bakes and thresholds each sprite) and must support additive
  blending for neon. The stress scene should be run in the heaviest theme
  before the bar is called met.
- **Kid-proofing:** nothing changes. Starter maps carry no colours.
- **Map format and saving (fog):** theme and side colours are device
  settings, not map data.
- **Sound (fog):** a theme may carry its own sounds, as Fleet's do.
- **The spec:** two decisions here are candidates for an ADR once the app
  exists: four themes with colour-alone sides, and code-drawn art.

**Terms** (for the app's `CONTEXT.md` once the app exists): **theme** (a
package that defines everything a player sees; not "look"), **side colour**
(a device setting, one of eight), **neighbour rule** (a side cannot take the
other side's colour or a colour next to it on the wheel).
