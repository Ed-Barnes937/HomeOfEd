# 02: Level 1 playable on a tablet

**What to build:** The tracer bullet: a child on a tablet or desktop plays level 1 (halves, no foe, three neutrals) to a win, with toggle picking and the ships readout.

Builds the game core (pure, in map units, fixed steps, seeded source): owned planets grow in proportion to size up to capacity (also by size), arrivals may exceed capacity and only pause growth, neutrals hold their garrison. Shown ships are the internal count rounded down; a send of pick k/n is `round(k/n × shown)`; the whole pie sends all shown ships; a 0-ship send is refused. Combat is plain subtraction, flipping only below zero (spec, Implementation Decisions). Fleets fly straight at constant speed and never collide. A level with no foe is won when you own every planet.

Builds the pick controller in toggle mode (select, toggle slices, send to any planet, switch with an empty pick, deselect on empty space; pick clears after a send, planet stays selected), the prototype's hit radius and 1.35x selected size.

Drawing goes through the theme interface from the start (ADR 0114), with one plain Deep space theme: planets as pies with slice lines on the selected planet, owner outlines (solid you, dashed foe, none neutral), fleets with ship counts, the readout beside the selected planet showing ships as the theme's ship icon.

Adds the read-only test hook on the canvas (silt's pattern): planet owners and ships, selection, pick, outcome. Level 1 starts with a fixed seed in tests.

The send-gesture prototype (variant E, the game loop, hit testing) is gitignored; read it at `/Users/edward.barnes@glean.co/Code/Worktrees/HomeOfEd/konquest-clone/.scratch/konquest/prototype-fleet-gesture/index.html`.

**Blocked by:** 01

**Status:** done (merged into konquest-clone, 2026-12-07)

- [ ] Unit: growth and capacity, arrivals above capacity pause growth, neutrals never grow
- [ ] Unit: rounding of shown ships and sends, whole-pie send leaves the planet yours at 0, 0-ship send refused
- [ ] Unit: combat subtraction, a tie (exactly 0) stays with the defender, flip below zero
- [ ] Unit: the toggle pick controller as a tap table
- [ ] Unit: level 1 is won when every planet is yours
- [ ] iwft: real taps select a planet, toggle slices, send, and capture a neutral; the hook reports owners and ships
- [ ] iwft: switching selection with an empty pick, reinforcing with a non-empty one, deselecting on empty space
- [ ] iwft: level 1 played to a win shows a win state
- [ ] The readout shows the exact ship count that will leave, with the ship icon and no word
- [ ] Owners are distinguishable by outline as well as colour
